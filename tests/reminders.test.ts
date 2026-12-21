import { describe, expect, it } from "vitest";

import {
  appointmentStart,
  clinicInstant,
  reminderDue,
  reminderText,
  type ReminderCandidate,
} from "@/lib/reminders";

function candidate(overrides: Partial<ReminderCandidate> = {}): ReminderCandidate {
  return {
    id: "a1",
    patient_name: "Arta Krasniqi",
    phone: "+383 44 111 222",
    scheduled_date: "2026-12-22",
    scheduled_time: "15:30:00",
    time_slot: null,
    status: "confirmed",
    service_label: null,
    service_title: { sq: "Ortodonci", en: "Orthodontics" },
    reminder_sent_for: null,
    ...overrides,
  };
}

describe("clinicInstant", () => {
  it("reads a time on the clinic's clock in winter (UTC+1)", () => {
    expect(clinicInstant("2026-12-22", "15:30").toISOString()).toBe("2026-12-22T14:30:00.000Z");
  });

  it("reads a time on the clinic's clock in summer (UTC+2)", () => {
    expect(clinicInstant("2026-07-01", "14:00").toISOString()).toBe("2026-07-01T12:00:00.000Z");
  });

  it("is right on the day the clocks go forward", () => {
    expect(clinicInstant("2026-03-29", "14:00").toISOString()).toBe("2026-03-29T12:00:00.000Z");
  });
});

describe("appointmentStart", () => {
  it("uses the part of the day when there is no exact time", () => {
    const start = appointmentStart(candidate({ scheduled_time: null, time_slot: "evening" }));
    expect(start.toISOString()).toBe("2026-12-22T16:00:00.000Z");
  });

  it("counts a request with no time at all as the clinic's opening time", () => {
    const start = appointmentStart(candidate({ scheduled_time: null, time_slot: null }));
    expect(start.toISOString()).toBe("2026-12-22T13:00:00.000Z");
  });
});

describe("reminderDue", () => {
  /* The appointment is at 14:30 UTC on 22 December. */
  const at = (iso: string) => new Date(iso);

  it("is due once the appointment is 12 hours away or less", () => {
    expect(reminderDue(candidate(), at("2026-12-22T02:30:00Z"))).toBe(true);
    expect(reminderDue(candidate(), at("2026-12-22T10:00:00Z"))).toBe(true);
  });

  it("waits while the appointment is more than 12 hours away", () => {
    expect(reminderDue(candidate(), at("2026-12-22T02:29:00Z"))).toBe(false);
  });

  it("sends nothing for an appointment that has started", () => {
    expect(reminderDue(candidate(), at("2026-12-22T14:30:00Z"))).toBe(false);
  });

  it("sends once per start time", () => {
    const sent = candidate({ reminder_sent_for: new Date("2026-12-22T14:30:00Z") });
    expect(reminderDue(sent, at("2026-12-22T10:00:00Z"))).toBe(false);
  });

  it("sends again when the appointment was moved after its reminder", () => {
    const moved = candidate({ reminder_sent_for: new Date("2026-12-21T14:30:00Z") });
    expect(reminderDue(moved, at("2026-12-22T10:00:00Z"))).toBe(true);
  });

  it("skips appointments that are cancelled, done or missed", () => {
    for (const status of ["cancelled", "completed", "no_show"] as const) {
      expect(reminderDue(candidate({ status }), at("2026-12-22T10:00:00Z"))).toBe(false);
    }
  });
});

describe("reminderText", () => {
  it("names the patient, the day and the time", () => {
    const text = reminderText(candidate(), new Date("2026-12-21T20:00:00Z"), "https://admin.example/appointments/a1");
    expect(text.title).toBe("Kujtesë: Arta Krasniqi, nesër, 15:30");
    expect(text.body).toBe("Ortodonci · +383 44 111 222");
    expect(text.lines).toContain("Hapeni në panel: https://admin.example/appointments/a1");
  });

  it("says when the appointment is still waiting for confirmation", () => {
    const text = reminderText(candidate({ status: "pending" }), new Date("2026-12-22T08:00:00Z"));
    expect(text.title).toBe("Kujtesë: Arta Krasniqi, sot, 15:30");
    expect(text.body).toContain("Ende pa konfirmuar");
  });
});
