import { describe, expect, it } from "vitest";

import { clinicTodayIso, daysBetween, relativeDayLabel } from "@/admin/format";

const labels = {
  relToday: "Today",
  relTomorrow: "Tomorrow",
  relYesterday: "Yesterday",
  relInDays: "In {n} days",
  relDaysAgo: "{n} days ago",
};

describe("daysBetween", () => {
  it("counts whole days either way", () => {
    expect(daysBetween("2026-12-17", "2026-12-17")).toBe(0);
    expect(daysBetween("2026-12-17", "2026-12-20")).toBe(3);
    expect(daysBetween("2026-12-17", "2026-12-10")).toBe(-7);
  });

  it("is not thrown by a daylight-saving change or a year end", () => {
    expect(daysBetween("2026-03-28", "2026-03-30")).toBe(2);
    expect(daysBetween("2026-12-31", "2027-01-01")).toBe(1);
  });

  it("gives null for a date it cannot read", () => {
    expect(daysBetween("2026-12-17", "soon")).toBeNull();
  });
});

describe("relativeDayLabel", () => {
  it("names the nearest days and counts the rest", () => {
    const today = "2026-12-17";
    expect(relativeDayLabel("2026-12-17", today, labels)).toBe("Today");
    expect(relativeDayLabel("2026-12-18", today, labels)).toBe("Tomorrow");
    expect(relativeDayLabel("2026-12-16", today, labels)).toBe("Yesterday");
    expect(relativeDayLabel("2026-12-22", today, labels)).toBe("In 5 days");
    expect(relativeDayLabel("2026-12-14", today, labels)).toBe("3 days ago");
  });
});

describe("clinicTodayIso", () => {
  it("is the date in Prishtina, not the server's", () => {
    /* 23:30 UTC on 31 December is already 1 January in Central Europe. */
    expect(clinicTodayIso(new Date("2026-12-31T23:30:00Z"))).toBe("2027-01-01");
    expect(clinicTodayIso(new Date("2026-06-15T10:00:00Z"))).toBe("2026-06-15");
  });
});
