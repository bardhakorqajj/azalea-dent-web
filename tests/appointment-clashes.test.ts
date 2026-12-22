import { describe, expect, it } from "vitest";

import {
  findClashes,
  scheduleChanged,
  type DayHours,
  type ExistingAppointment,
} from "@/lib/appointment-clashes";

const hours: DayHours = {
  mon: { opens: "14:00", closes: "20:00" },
  tue: { opens: "14:00", closes: "20:00" },
  wed: { opens: "14:00", closes: "20:00" },
  thu: { opens: "14:00", closes: "20:00" },
  fri: { opens: "14:00", closes: "20:00" },
  sat: { opens: "", closes: "" },
  sun: { opens: "", closes: "" },
};

/* 2026-12-21 is a Monday, 2026-12-27 a Sunday. */
const monday = "2026-12-21";

function other(overrides: Partial<ExistingAppointment> = {}): ExistingAppointment {
  return {
    id: "a",
    patientName: "Valon Shala",
    time: "16:00",
    durationMinutes: 30,
    teamMemberId: "dr-1",
    teamMemberName: "Dr. Arta",
    ...overrides,
  };
}

describe("findClashes", () => {
  it("finds the same doctor booked twice", () => {
    const clashes = findClashes(
      { date: monday, time: "16:15", durationMinutes: 30, teamMemberId: "dr-1" },
      [other()],
      hours,
    );
    expect(clashes).toEqual([
      { kind: "overlap", id: "a", patientName: "Valon Shala", start: "16:00", end: "16:30", teamMemberName: "Dr. Arta" },
    ]);
  });

  it("lets two doctors see patients at the same time", () => {
    expect(
      findClashes({ date: monday, time: "16:00", durationMinutes: 30, teamMemberId: "dr-2" }, [other()], hours),
    ).toEqual([]);
  });

  it("counts an overlap when either visit has no doctor", () => {
    const clashes = findClashes(
      { date: monday, time: "16:00", durationMinutes: null, teamMemberId: null },
      [other()],
      hours,
    );
    expect(clashes).toHaveLength(1);
    expect(clashes[0]).toMatchObject({ kind: "overlap", teamMemberName: null });
  });

  it("does not count visits that only touch end to start", () => {
    expect(
      findClashes({ date: monday, time: "16:30", durationMinutes: 30, teamMemberId: "dr-1" }, [other()], hours),
    ).toEqual([]);
  });

  it("uses 30 minutes when a visit has no length", () => {
    expect(
      findClashes(
        { date: monday, time: "16:20", durationMinutes: null, teamMemberId: "dr-1" },
        [other({ durationMinutes: null })],
        hours,
      ),
    ).toHaveLength(1);
  });

  it("ignores visits with no time", () => {
    expect(
      findClashes({ date: monday, time: "16:00", durationMinutes: 30, teamMemberId: "dr-1" }, [other({ time: null })], hours),
    ).toEqual([]);
  });

  it("warns about a closed day, even with no time", () => {
    expect(
      findClashes({ date: "2026-12-27", time: null, durationMinutes: null, teamMemberId: null }, [], hours),
    ).toEqual([{ kind: "closed" }]);
  });

  it("warns when a visit starts before opening or runs past closing", () => {
    expect(
      findClashes({ date: monday, time: "13:30", durationMinutes: 30, teamMemberId: null }, [], hours),
    ).toEqual([{ kind: "outsideHours", opens: "14:00", closes: "20:00" }]);
    expect(
      findClashes({ date: monday, time: "19:45", durationMinutes: 30, teamMemberId: null }, [], hours),
    ).toEqual([{ kind: "outsideHours", opens: "14:00", closes: "20:00" }]);
    expect(
      findClashes({ date: monday, time: "19:30", durationMinutes: 30, teamMemberId: null }, [], hours),
    ).toEqual([]);
  });

  it("skips the hours check when no hours are set", () => {
    const none = Object.fromEntries(Object.keys(hours).map((day) => [day, { opens: "", closes: "" }])) as DayHours;
    expect(
      findClashes({ date: "2026-12-27", time: "09:00", durationMinutes: 30, teamMemberId: null }, [], none),
    ).toEqual([]);
  });
});

describe("scheduleChanged", () => {
  const slot = { date: monday, time: "16:00", durationMinutes: 30, teamMemberId: "dr-1" };

  it("is false when only other fields change", () => {
    expect(scheduleChanged(slot, { ...slot })).toBe(false);
  });

  it("is true when the day, time, length or doctor changes", () => {
    expect(scheduleChanged(slot, { ...slot, date: "2026-12-22" })).toBe(true);
    expect(scheduleChanged(slot, { ...slot, time: "17:00" })).toBe(true);
    expect(scheduleChanged(slot, { ...slot, durationMinutes: 45 })).toBe(true);
    expect(scheduleChanged(slot, { ...slot, teamMemberId: null })).toBe(true);
  });
});
