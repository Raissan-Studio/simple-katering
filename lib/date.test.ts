import { describe, expect, it } from "vitest";

import {
  addDays,
  formatDeliveryTime,
  formatEventDate,
  getMinimumOrderDate,
  getTodayInJakarta,
  isDeliveryTimeAllowed,
  isEventDateAllowed,
} from "./date";

const NOW_IN_JAKARTA_MORNING = new Date("2026-12-26T03:00:00Z");

describe("getTodayInJakarta", () => {
  it("memakai tanggal Asia/Jakarta, bukan tanggal UTC", () => {
    expect(getTodayInJakarta(new Date("2026-12-26T16:59:59Z"))).toBe(
      "2026-12-26",
    );
    expect(getTodayInJakarta(new Date("2026-12-26T17:00:00Z"))).toBe(
      "2026-12-27",
    );
  });
});

describe("addDays", () => {
  it("menambah hari melewati batas bulan dan tahun", () => {
    expect(addDays("2026-12-30", 2)).toBe("2027-01-01");
    expect(addDays("2026-12-31", 2)).toBe("2027-01-02");
    expect(addDays("2028-02-28", 2)).toBe("2028-03-01");
  });

  it("menolak tanggal atau jumlah hari yang tidak valid", () => {
    expect(() => addDays("2026-02-30", 1)).toThrow(RangeError);
    expect(() => addDays("28-12-2026", 1)).toThrow(RangeError);
    expect(() => addDays("2026-12-28", 1.5)).toThrow(RangeError);
  });
});

describe("getMinimumOrderDate", () => {
  it("menghitung H-2 dari tanggal hari ini di Asia/Jakarta", () => {
    expect(getMinimumOrderDate(NOW_IN_JAKARTA_MORNING)).toBe("2026-12-28");
  });

  it("ikut bergeser saat tanggal Jakarta sudah berganti hari", () => {
    expect(getMinimumOrderDate(new Date("2026-12-26T17:30:00Z"))).toBe(
      "2026-12-29",
    );
  });
});

describe("isEventDateAllowed", () => {
  it("menolak H-1 dan menerima H-2", () => {
    expect(isEventDateAllowed("2026-12-27", NOW_IN_JAKARTA_MORNING)).toBe(false);
    expect(isEventDateAllowed("2026-12-28", NOW_IN_JAKARTA_MORNING)).toBe(true);
  });

  it("menerima tanggal setelah H-2", () => {
    expect(isEventDateAllowed("2026-12-29", NOW_IN_JAKARTA_MORNING)).toBe(true);
    expect(isEventDateAllowed("2027-01-10", NOW_IN_JAKARTA_MORNING)).toBe(true);
  });

  it("menolak tanggal kosong, format salah, atau tanggal yang tidak ada", () => {
    expect(isEventDateAllowed("", NOW_IN_JAKARTA_MORNING)).toBe(false);
    expect(isEventDateAllowed("28-12-2026", NOW_IN_JAKARTA_MORNING)).toBe(false);
    expect(isEventDateAllowed("2026-02-30", NOW_IN_JAKARTA_MORNING)).toBe(false);
  });

  it("memakai pergantian hari Asia/Jakarta saat menentukan batas", () => {
    const lateNightInJakarta = new Date("2026-12-26T17:30:00Z");

    expect(isEventDateAllowed("2026-12-28", lateNightInJakarta)).toBe(false);
    expect(isEventDateAllowed("2026-12-29", lateNightInJakarta)).toBe(true);
  });
});

describe("formatEventDate", () => {
  it("memformat hari dan tanggal dalam bahasa Indonesia", () => {
    expect(formatEventDate("2026-12-28")).toBe("Senin, 28 Desember 2026");
    expect(formatEventDate("2027-01-01")).toBe("Jumat, 1 Januari 2027");
  });

  it("menolak tanggal yang tidak valid", () => {
    expect(() => formatEventDate("2026-02-30")).toThrow(RangeError);
    expect(() => formatEventDate("")).toThrow(RangeError);
  });
});

describe("isDeliveryTimeAllowed", () => {
  it("menolak 06.59 dan menerima 07.00", () => {
    expect(isDeliveryTimeAllowed("06:59")).toBe(false);
    expect(isDeliveryTimeAllowed("07:00")).toBe(true);
  });

  it("menerima 18.00 dan menolak 18.01", () => {
    expect(isDeliveryTimeAllowed("18:00")).toBe(true);
    expect(isDeliveryTimeAllowed("18:01")).toBe(false);
  });

  it("menolak format atau jam yang tidak valid", () => {
    expect(isDeliveryTimeAllowed("")).toBe(false);
    expect(isDeliveryTimeAllowed("7:00")).toBe(false);
    expect(isDeliveryTimeAllowed("24:00")).toBe(false);
    expect(isDeliveryTimeAllowed("12:60")).toBe(false);
  });
});

describe("formatDeliveryTime", () => {
  it("mengubah pemisah jam menjadi titik", () => {
    expect(formatDeliveryTime("07:00")).toBe("07.00");
    expect(formatDeliveryTime("09:30")).toBe("09.30");
    expect(formatDeliveryTime("18:00")).toBe("18.00");
  });

  it("menolak format jam yang tidak valid", () => {
    expect(() => formatDeliveryTime("9.30")).toThrow(RangeError);
    expect(() => formatDeliveryTime("25:00")).toThrow(RangeError);
  });
});
