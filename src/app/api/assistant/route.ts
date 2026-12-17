import Anthropic from "@anthropic-ai/sdk";
import { NextResponse } from "next/server";

import { isLocale, type Locale } from "@/i18n/config";
import { assistantSystemPrompt, pageLanguageNote } from "@/lib/assistant/prompt";

/**
 * The website chat assistant.
 *
 * Takes the visible conversation from the chat window and streams back the
 * assistant's reply as plain text. The model only sees the clinic's own
 * published content (see `lib/assistant/knowledge.ts`), and nothing is stored:
 * the conversation lives in the visitor's browser tab and is gone when it is
 * closed.
 *
 * Without `ANTHROPIC_API_KEY` the route answers 503 and the chat button is not
 * rendered at all, so the site works the same as before until a key is set.
 */

export const runtime = "nodejs";

const MODEL = "claude-opus-5-5";

/** The most turns of history sent, and the longest message accepted. */
const MAX_TURNS = 12;
const MAX_MESSAGE_CHARS = 1000;

/** Best-effort throttle per address: serverless instances are short-lived,
 *  so this trims floods rather than acting as a hard guarantee. */
const RATE_LIMIT = { windowMs: 10 * 60_000, max: 30 };
const hits = new Map<string, { count: number; resetAt: number }>();

function rateLimited(key: string): boolean {
  const now = Date.now();
  const entry = hits.get(key);
  if (!entry || now > entry.resetAt) {
    hits.set(key, { count: 1, resetAt: now + RATE_LIMIT.windowMs });
    return false;
  }
  entry.count += 1;
  if (hits.size > 1000) {
    for (const [k, v] of hits) if (now > v.resetAt) hits.delete(k);
  }
  return entry.count > RATE_LIMIT.max;
}

function clientKey(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  return forwarded?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "unknown";
}

/** The conversation as the browser sent it, checked and trimmed. */
function parseConversation(value: unknown): Anthropic.MessageParam[] | null {
  if (!Array.isArray(value) || value.length === 0) return null;

  const messages: Anthropic.MessageParam[] = [];
  for (const entry of value.slice(-MAX_TURNS)) {
    if (!entry || typeof entry !== "object") return null;
    const { role, content } = entry as Record<string, unknown>;
    if ((role !== "user" && role !== "assistant") || typeof content !== "string") return null;
    const text = content.trim().slice(0, MAX_MESSAGE_CHARS);
    if (!text) return null;
    messages.push({ role, content: text });
  }

  /* The API wants the first turn from the visitor and the last one too. */
  while (messages[0] && messages[0].role !== "user") messages.shift();
  if (messages.at(-1)?.role !== "user") return null;
  return messages;
}

/** Said when the model declines or returns nothing, in the page language. */
const FALLBACK_REPLY: Record<Locale, string> = {
  sq: "Më vjen keq, për këtë nuk mund t'ju ndihmoj këtu. Ju lutem telefononi klinikën ose na shkruani në WhatsApp.",
  en: "Sorry, I can't help with that here. Please call the clinic or write to us on WhatsApp.",
  de: "Das kann ich hier leider nicht beantworten. Bitte rufen Sie die Praxis an oder schreiben Sie uns auf WhatsApp.",
};

let client: Anthropic | null = null;

export async function POST(request: Request) {
  if (!process.env.ANTHROPIC_API_KEY) {
    return NextResponse.json({ error: "not_configured" }, { status: 503 });
  }

  if (rateLimited(clientKey(request))) {
    return NextResponse.json({ error: "rate_limited" }, { status: 429 });
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }

  const locale: Locale = typeof body.locale === "string" && isLocale(body.locale) ? body.locale : "sq";
  const messages = parseConversation(body.messages);
  if (!messages) {
    return NextResponse.json({ error: "invalid_conversation" }, { status: 400 });
  }

  client ??= new Anthropic();

  const stream = client.beta.messages.stream({
    model: MODEL,
    max_tokens: 2048,
    /* Short factual answers: low effort keeps replies quick and cheap. */
    output_config: { effort: "low" },
    /* If the model declines a question, the API retries it on a suitable
       fallback model inside the same request. */
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    system: [
      {
        type: "text",
        text: assistantSystemPrompt(),
        cache_control: { type: "ephemeral" },
      },
      { type: "text", text: pageLanguageNote(locale) },
    ],
    messages,
  });

  const encoder = new TextEncoder();
  const readable = new ReadableStream<Uint8Array>({
    async start(controller) {
      let sent = false;
      try {
        for await (const event of stream) {
          if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
            sent = true;
            controller.enqueue(encoder.encode(event.delta.text));
          }
        }
        const final = await stream.finalMessage();
        if (!sent || final.stop_reason === "refusal") {
          controller.enqueue(encoder.encode((sent ? "\n\n" : "") + FALLBACK_REPLY[locale]));
        }
      } catch (error) {
        console.error("[assistant]", error instanceof Anthropic.APIError ? `${error.status} ${error.message}` : error);
        controller.enqueue(encoder.encode((sent ? "\n\n" : "") + FALLBACK_REPLY[locale]));
      } finally {
        controller.close();
      }
    },
    cancel() {
      stream.abort();
    },
  });

  return new Response(readable, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}
