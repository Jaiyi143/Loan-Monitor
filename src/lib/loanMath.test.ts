import { describe, expect, it } from "vitest";
import {
  addMonthsIso,
  allocateWaterfall,
  formatPHP,
  generateFlatMonthlySchedule,
  getAllocationStatus,
  getEffectiveScheduleStatus,
  toCsv,
} from "./loanMath";

describe("addMonthsIso", () => {
  it("clamps month-end dates like Jan 31 to Feb 28/29", () => {
    expect(addMonthsIso("2026-01-31", 1)).toBe("2026-02-28");
    expect(addMonthsIso("2024-01-31", 1)).toBe("2024-02-29");
    expect(addMonthsIso("2026-01-31", 2)).toBe("2026-03-31");
  });
});

describe("generateFlatMonthlySchedule", () => {
  it("applies the flat rate for every month and reconciles cents in the final installment", () => {
    const result = generateFlatMonthlySchedule(10000, 2, 9, "2026-01-31");
    expect(result.totalInterest).toBe(1800);
    expect(result.totalPayable).toBe(11800);
    expect(result.installments).toHaveLength(9);
    expect(result.installments[0]).toEqual({ installmentNumber: 1, dueDate: "2026-02-28", amountDue: 1311.11 });
    expect(result.installments[8]).toEqual({ installmentNumber: 9, dueDate: "2026-10-31", amountDue: 1311.12 });
    const sum = result.installments.reduce((acc, row) => acc + row.amountDue, 0);
    expect(Math.round(sum * 100) / 100).toBe(11800);
  });

  it("rounds interest after multiplying by the full term", () => {
    const result = generateFlatMonthlySchedule(1, 0.5, 3, "2026-01-15");
    expect(result.totalInterest).toBe(0.02);
    expect(result.installments.map(({ amountDue }) => amountDue)).toEqual([0.34, 0.34, 0.34]);
  });

  it("supports zero interest loans", () => {
    const result = generateFlatMonthlySchedule(6000, 0, 6, "2026-05-01");
    expect(result.totalInterest).toBe(0);
    expect(result.totalPayable).toBe(6000);
    expect(result.installments).toHaveLength(6);
    expect(result.installments[0].amountDue).toBe(1000);
  });

  it("rejects invalid parameters", () => {
    expect(() => generateFlatMonthlySchedule(0, 10, 3, "2026-01-01")).toThrow();
    expect(() => generateFlatMonthlySchedule(1000, -1, 3, "2026-01-01")).toThrow();
    expect(() => generateFlatMonthlySchedule(1000, 10, 0, "2026-01-01")).toThrow();
  });
});

describe("getEffectiveScheduleStatus", () => {
  it("marks past-due pending and partial installments as overdue, but never paid", () => {
    expect(getEffectiveScheduleStatus("pending", "2026-11-25", "2026-11-26")).toBe("overdue");
    expect(getEffectiveScheduleStatus("partial", "2026-11-25", "2026-11-26")).toBe("overdue");
    expect(getEffectiveScheduleStatus("paid", "2026-11-25", "2026-11-26")).toBe("paid");
    expect(getEffectiveScheduleStatus("pending", "2026-11-26", "2026-11-26")).toBe("pending");
  });
});

describe("allocateWaterfall", () => {
  const schedule = [
    { installmentNumber: 1, amountDueCents: 10000 },
    { installmentNumber: 2, amountDueCents: 10000 },
    { installmentNumber: 3, amountDueCents: 10000 },
  ];

  it("reduces only the current month and leaves later months untouched", () => {
    const allocation = allocateWaterfall(schedule, 4000);

    expect(allocation.get(1)).toEqual({ paidCents: 4000, remainingCents: 6000 });
    expect(allocation.get(2)).toEqual({ paidCents: 0, remainingCents: 10000 });
    expect(allocation.get(3)).toEqual({ paidCents: 0, remainingCents: 10000 });
    expect(getAllocationStatus(allocation.get(1)!)).toBe("partial");
  });

  it("moves to the next month only after the current month is fully paid", () => {
    const allocation = allocateWaterfall(schedule, 15000);

    expect(allocation.get(1)).toEqual({ paidCents: 10000, remainingCents: 0 });
    expect(allocation.get(2)).toEqual({ paidCents: 5000, remainingCents: 5000 });
    expect(allocation.get(3)).toEqual({ paidCents: 0, remainingCents: 10000 });
    expect(getAllocationStatus(allocation.get(2)!)).toBe("partial");
  });

  it("never allocates more than the schedule total", () => {
    const allocation = allocateWaterfall([{ installmentNumber: 1, amountDueCents: 10000 }], 15000);

    expect(allocation.get(1)).toEqual({ paidCents: 10000, remainingCents: 0 });
  });
});

describe("getAllocationStatus", () => {
  it("returns paid when remainingCents is zero or negative", () => {
    expect(getAllocationStatus({ paidCents: 10000, remainingCents: 0 })).toBe("paid");
    expect(getAllocationStatus({ paidCents: 10000, remainingCents: -1 })).toBe("paid");
  });

  it("returns partial when paidCents > 0 and remainingCents > 0", () => {
    expect(getAllocationStatus({ paidCents: 1, remainingCents: 9999 })).toBe("partial");
    expect(getAllocationStatus({ paidCents: 5000, remainingCents: 5000 })).toBe("partial");
  });

  it("returns pending when paidCents is zero and remainingCents > 0", () => {
    expect(getAllocationStatus({ paidCents: 0, remainingCents: 10000 })).toBe("pending");
    expect(getAllocationStatus({ paidCents: 0, remainingCents: 1 })).toBe("pending");
  });
});

describe("formatPHP & toCsv", () => {
  it("formats peso currency and escapes CSV safely", () => {
    expect(formatPHP(12500.5)).toContain("12,500.50");
    expect(toCsv(["Name", "Amount"], [['Doe, "Jane"', "=1000"]])).toBe(
      'Name,Amount\r\n"Doe, ""Jane""",\'=1000',
    );
  });
});
