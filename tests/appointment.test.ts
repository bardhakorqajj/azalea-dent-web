import { describe, expect, it } from "vitest";

import {
  BOOKING_HOURS,
  bookingSlots,
  emptyAppointment,
  formatRequest,
  hasErrors,
  isFutureDate,
  isOpenDay,
  isValidEmail,
  isValidPhone,
  isValidTime,
  validateAppointment,
  type AppointmentRequest,
} from "@/lib/appointment";
import { de as deDict } from "@/i18n/dictionaries/de";
import { en as enDict } from "@/i18n/dictionaries/en";
import { sq as sqDict } from "@/i18n/dictionaries/sq";
import { REFERRAL_OPTIONS, isReferral } from "@/lib/referral";

const TODAY = new Date("2026-06-15T10:00:00Z");

function valid(overrides: Partial<AppointmentRequest> = {}): AppointmentRequest {
  return {
    ...emptyAppointment,
    name: "Arta Berisha",
    phone: "+383 44 123 456",
    service: "kirurgji-orale",
    date: "2026-06-19", // a Friday
    consent: true,
    ...overrides,
  };
}

describe("isValidPhone", () => {
  it("accepts international and local formats", () => {
    expect(isValidPhone("+383 44 123 456")).toBe(true);
    expect(isValidPhone("044 123 456")).toBe(true);
    expect(isValidPhone("(044) 123-456")).toBe(true);
  });

  it("rejects too short, too long and non-numeric input", () => {
    expect(isValidPhone("12345")).toBe(false);
    expect(isValidPhone("1234567890123456")).toBe(false);
    expect(isValidPhone("not a phone")).toBe(false);
    expect(isValidPhone("")).toBe(false);
  });
});

describe("isValidEmail", () => {
  it("accepts a normal address", () => {
    expect(isValidEmail("arta@example.com")).toBe(true);
  });

  it("rejects malformed addresses", () => {
    expect(isValidEmail("arta@example")).toBe(false);
    expect(isValidEmail("arta example.com")).toBe(false);
    expect(isValidEmail("@example.com")).toBe(false);
  });
});

describe("isValidTime", () => {
  it("accepts a 24h time of day", () => {
    expect(isValidTime("00:00")).toBe(true);
    expect(isValidTime("14:30")).toBe(true);
    expect(isValidTime("23:59")).toBe(true);
  });

  it("rejects anything that is not one", () => {
    expect(isValidTime("24:00")).toBe(false);
    expect(isValidTime("14:60")).toBe(false);
    expect(isValidTime("9:30")).toBe(false);
    expect(isValidTime("14:30:00")).toBe(false);
    expect(isValidTime("afternoon")).toBe(false);
    expect(isValidTime("")).toBe(false);
  });
});

describe("BOOKING_HOURS", () => {
  it("offers every 5 minutes from 08:00 to 20:00", () => {
    expect(BOOKING_HOURS).toEqual({ opens: "08:00", closes: "20:00" });
    const slots = bookingSlots();
    expect(slots[0]).toBe("08:00");
    expect(slots[1]).toBe("08:05");
    expect(slots.at(-1)).toBe("20:00");
    expect(slots).toHaveLength(145);
    expect(slots).toContain("16:35");
    expect(slots).not.toContain("16:37");
  });
});

describe("isOpenDay", () => {
  it("takes weekdays and blocks the weekend", () => {
    expect(isOpenDay("2026-06-15")).toBe(true); // Monday
    expect(isOpenDay("2026-06-19")).toBe(true); // Friday
    expect(isOpenDay("2026-06-20")).toBe(false); // Saturday
    expect(isOpenDay("2026-06-21")).toBe(false); // Sunday
    expect(isOpenDay("not a date")).toBe(false);
  });
});

describe("isFutureDate", () => {
  it("accepts today and later", () => {
    expect(isFutureDate("2026-06-15", TODAY)).toBe(true);
    expect(isFutureDate("2026-12-01", TODAY)).toBe(true);
  });

  it("rejects past dates and malformed input", () => {
    expect(isFutureDate("2026-06-14", TODAY)).toBe(false);
    expect(isFutureDate("15/06/2026", TODAY)).toBe(false);
    expect(isFutureDate("", TODAY)).toBe(false);
  });
});

describe("validateAppointment", () => {
  it("passes a complete request", () => {
    expect(hasErrors(validateAppointment(valid(), TODAY))).toBe(false);
  });

  it("reports every missing required field on an empty form", () => {
    const errors = validateAppointment(emptyAppointment, TODAY);
    expect(errors).toMatchObject({
      name: "name",
      phone: "phone",
      service: "service",
      date: "date",
      consent: "consent",
    });
  });

  it("treats email as optional but validates it when present", () => {
    expect(validateAppointment(valid({ email: "" }), TODAY).email).toBeUndefined();
    expect(validateAppointment(valid({ email: "nope" }), TODAY).email).toBe("email");
  });

  it("distinguishes a missing date from a past one", () => {
    expect(validateAppointment(valid({ date: "" }), TODAY).date).toBe("date");
    expect(validateAppointment(valid({ date: "2020-01-01" }), TODAY).date).toBe("datePast");
  });

  it("only accepts a known service slug or 'other'", () => {
    expect(validateAppointment(valid({ service: "other" }), TODAY).service).toBeUndefined();
    expect(validateAppointment(valid({ service: "made-up" }), TODAY).service).toBe("service");
  });

  it("leaves the time optional but checks the one that is given", () => {
    expect(validateAppointment(valid({ time: "" }), TODAY).time).toBeUndefined();
    expect(validateAppointment(valid({ time: "15:30" }), TODAY).time).toBeUndefined();
    expect(validateAppointment(valid({ time: "not a time" }), TODAY).time).toBe("time");
  });

  it("refuses a weekend day", () => {
    expect(validateAppointment(valid({ date: "2026-06-20" }), TODAY).date).toBe("dateClosed");
  });

  it("takes only 5-minute times from 08:00 to 20:00", () => {
    expect(validateAppointment(valid({ time: "08:00" }), TODAY).time).toBeUndefined();
    expect(validateAppointment(valid({ time: "15:15" }), TODAY).time).toBeUndefined();
    expect(validateAppointment(valid({ time: "20:00" }), TODAY).time).toBeUndefined();
    expect(validateAppointment(valid({ time: "07:55" }), TODAY).time).toBe("time");
    expect(validateAppointment(valid({ time: "14:07" }), TODAY).time).toBe("time");
    expect(validateAppointment(valid({ time: "20:05" }), TODAY).time).toBe("time");
    expect(validateAppointment(valid({ time: "03:00" }), TODAY).time).toBe("time");
  });

  it("requires consent", () => {
    expect(validateAppointment(valid({ consent: false }), TODAY).consent).toBe("consent");
  });
});

describe("formatRequest", () => {
  const labels = {
    name: "Name",
    phone: "Phone",
    email: "Email",
    service: "Service",
    date: "Date",
    time: "Time",
    message: "Message",
  };

  it("omits the optional fields that are empty", () => {
    const summary = formatRequest(valid(), labels);
    expect(summary).toContain("Name: Arta Berisha");
    expect(summary).not.toContain("Email:");
    expect(summary).not.toContain("Message:");
  });

  it("includes optional fields once filled", () => {
    const summary = formatRequest(
      valid({ email: "arta@example.com", time: "15:30", message: "Dhimbje dhëmbi" }),
      labels,
    );
    expect(summary).toContain("Email: arta@example.com");
    expect(summary).toContain("Time: 15:30");
    expect(summary).toContain("Message: Dhimbje dhëmbi");
  });
});

describe("referral (Si na gjetët?)", () => {
  it("is optional: a request without it is valid", () => {
    expect(hasErrors(validateAppointment(valid({ referral: "" }), TODAY))).toBe(false);
  });

  it("never blocks a booking, whatever it holds", () => {
    expect(hasErrors(validateAppointment(valid({ referral: "nonsense" }), TODAY))).toBe(false);
  });

  it("offers only answers every language has a label for", () => {
    for (const dictionary of [sqDict, enDict, deDict]) {
      for (const option of REFERRAL_OPTIONS) {
        expect(dictionary.appointment.form.referralOptions[option].trim()).not.toBe("");
      }
    }
    expect(isReferral("instagram")).toBe(true);
    expect(isReferral("Instagram")).toBe(false);
    expect(isReferral(undefined)).toBe(false);
  });
});
