import { APP_ICONS } from "@/lib/admin/app-icons";

/**
 * The dashboard app's icons, generated from the clinic mark by
 * `scripts/generate-icons.mjs`. Public for the same reason as the manifest:
 * the phone asks for them without a session.
 */

export const dynamic = "force-static";

export function generateStaticParams() {
  return Object.keys(APP_ICONS).map((name) => ({ name }));
}

export async function GET(_request: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  const base64 = Object.hasOwn(APP_ICONS, name) ? APP_ICONS[name] : undefined;
  if (!base64) return new Response(null, { status: 404 });

  return new Response(Buffer.from(base64, "base64"), {
    headers: {
      "Content-Type": "image/png",
      "Cache-Control": "public, max-age=604800",
    },
  });
}
