import { describe, expect, it } from "vitest";

import {
  ERROR_MESSAGES,
  isValidOrder,
  validateOrder,
  type OrderDraft,
} from "./validate";

// 26 Desember 2026, 10.00 WIB. Tanggal paling cepat: 28 Desember 2026.
const NOW = new Date("2026-12-26T03:00:00Z");

function makeOrder(overrides: Partial<OrderDraft> = {}): OrderDraft {
  return {
    items: { m1: 10 },
    name: "Rina",
    date: "2026-12-28",
    time: "09:30",
    method: "delivery",
    address: "Jl. Melati No. 10, Bandung",
    note: "Tidak pedas",
    ...overrides,
  };
}

describe("validateOrder", () => {
  it("menerima pesanan yang lengkap dan valid", () => {
    expect(validateOrder(makeOrder(), NOW)).toEqual({});
    expect(isValidOrder(makeOrder(), NOW)).toBe(true);
  });

  it("mengembalikan error sesuai urutan field di form", () => {
    const errors = validateOrder(
      {
        items: {},
        name: "",
        date: "",
        time: "",
        method: "",
      },
      NOW,
    );

    expect(Object.keys(errors)).toEqual([
      "items",
      "name",
      "date",
      "time",
      "method",
    ]);
    expect(errors).toEqual({
      items: ERROR_MESSAGES.itemsMin,
      name: ERROR_MESSAGES.name,
      date: ERROR_MESSAGES.date,
      time: ERROR_MESSAGES.time,
      method: ERROR_MESSAGES.method,
    });
  });

  describe("jumlah porsi", () => {
    it("menolak 9 porsi dan menerima 10 porsi", () => {
      expect(validateOrder(makeOrder({ items: { m1: 9 } }), NOW).items).toBe(
        ERROR_MESSAGES.itemsMin,
      );
      expect(
        validateOrder(makeOrder({ items: { m1: 10 } }), NOW).items,
      ).toBeUndefined();
    });

    it("menerima 500 porsi dan menolak 501 porsi", () => {
      expect(
        validateOrder(makeOrder({ items: { m1: 500 } }), NOW).items,
      ).toBeUndefined();
      expect(validateOrder(makeOrder({ items: { m1: 501 } }), NOW).items).toBe(
        ERROR_MESSAGES.itemsMax,
      );
    });

    it("menjumlahkan porsi dari beberapa menu", () => {
      expect(
        validateOrder(makeOrder({ items: { m1: 4, m2: 3, m3: 2 } }), NOW).items,
      ).toBe(ERROR_MESSAGES.itemsMin);
      expect(
        validateOrder(makeOrder({ items: { m1: 4, m2: 3, m3: 3 } }), NOW).items,
      ).toBeUndefined();
    });

    it("menolak jumlah negatif, desimal, dan id menu asing", () => {
      expect(validateOrder(makeOrder({ items: { m1: -1 } }), NOW).items).toBe(
        ERROR_MESSAGES.itemsInvalid,
      );
      expect(validateOrder(makeOrder({ items: { m1: 10.5 } }), NOW).items).toBe(
        ERROR_MESSAGES.itemsInvalid,
      );
      expect(validateOrder(makeOrder({ items: { asing: 10 } }), NOW).items).toBe(
        ERROR_MESSAGES.itemsInvalid,
      );
    });
  });

  describe("nama pemesan", () => {
    it("menerima 2 sampai 60 karakter setelah trim", () => {
      expect(validateOrder(makeOrder({ name: "Al" }), NOW).name).toBeUndefined();
      expect(
        validateOrder(makeOrder({ name: `  ${"a".repeat(60)}  ` }), NOW).name,
      ).toBeUndefined();
    });

    it("menolak nama kosong, terlalu pendek, atau terlalu panjang", () => {
      expect(validateOrder(makeOrder({ name: "" }), NOW).name).toBe(
        ERROR_MESSAGES.name,
      );
      expect(validateOrder(makeOrder({ name: "A" }), NOW).name).toBe(
        ERROR_MESSAGES.name,
      );
      expect(validateOrder(makeOrder({ name: "A " }), NOW).name).toBe(
        ERROR_MESSAGES.name,
      );
      expect(
        validateOrder(makeOrder({ name: "a".repeat(61) }), NOW).name,
      ).toBe(ERROR_MESSAGES.name);
    });
  });

  describe("tanggal acara", () => {
    it("menolak H-1 dan menerima H-2", () => {
      expect(validateOrder(makeOrder({ date: "2026-12-27" }), NOW).date).toBe(
        ERROR_MESSAGES.date,
      );
      expect(
        validateOrder(makeOrder({ date: "2026-12-28" }), NOW).date,
      ).toBeUndefined();
    });

    it("menolak tanggal kosong atau tidak valid", () => {
      expect(validateOrder(makeOrder({ date: "" }), NOW).date).toBe(
        ERROR_MESSAGES.date,
      );
      expect(validateOrder(makeOrder({ date: "2026-02-30" }), NOW).date).toBe(
        ERROR_MESSAGES.date,
      );
    });
  });

  describe("jam antar", () => {
    it("menolak 06.59 dan menerima 07.00", () => {
      expect(validateOrder(makeOrder({ time: "06:59" }), NOW).time).toBe(
        ERROR_MESSAGES.time,
      );
      expect(
        validateOrder(makeOrder({ time: "07:00" }), NOW).time,
      ).toBeUndefined();
    });

    it("menerima 18.00 dan menolak 18.01", () => {
      expect(
        validateOrder(makeOrder({ time: "18:00" }), NOW).time,
      ).toBeUndefined();
      expect(validateOrder(makeOrder({ time: "18:01" }), NOW).time).toBe(
        ERROR_MESSAGES.time,
      );
    });

    it("menolak jam kosong atau format yang salah", () => {
      expect(validateOrder(makeOrder({ time: "" }), NOW).time).toBe(
        ERROR_MESSAGES.time,
      );
      expect(validateOrder(makeOrder({ time: "9.30" }), NOW).time).toBe(
        ERROR_MESSAGES.time,
      );
    });
  });

  describe("cara terima dan alamat", () => {
    it("mewajibkan pilihan cara terima", () => {
      expect(validateOrder(makeOrder({ method: "" }), NOW).method).toBe(
        ERROR_MESSAGES.method,
      );
    });

    it("mewajibkan alamat 10 sampai 200 karakter bila diantar", () => {
      expect(validateOrder(makeOrder({ address: undefined }), NOW).address).toBe(
        ERROR_MESSAGES.address,
      );
      expect(validateOrder(makeOrder({ address: "123456789" }), NOW).address).toBe(
        ERROR_MESSAGES.address,
      );
      expect(
        validateOrder(makeOrder({ address: "1234567890" }), NOW).address,
      ).toBeUndefined();
      expect(
        validateOrder(makeOrder({ address: "a".repeat(200) }), NOW).address,
      ).toBeUndefined();
      expect(
        validateOrder(makeOrder({ address: "a".repeat(201) }), NOW).address,
      ).toBe(ERROR_MESSAGES.address);
    });

    it("tidak memvalidasi alamat bila ambil sendiri", () => {
      expect(
        validateOrder(
          makeOrder({ method: "pickup", address: undefined }),
          NOW,
        ).address,
      ).toBeUndefined();
      expect(
        validateOrder(
          makeOrder({ method: "pickup", address: "pendek" }),
          NOW,
        ).address,
      ).toBeUndefined();
    });
  });

  describe("catatan", () => {
    it("boleh kosong dan maksimal 200 karakter setelah trim", () => {
      expect(
        validateOrder(makeOrder({ note: undefined }), NOW).note,
      ).toBeUndefined();
      expect(
        validateOrder(makeOrder({ note: "a".repeat(200) }), NOW).note,
      ).toBeUndefined();
      expect(
        validateOrder(makeOrder({ note: ` ${"a".repeat(200)} ` }), NOW).note,
      ).toBeUndefined();
    });

    it("menolak catatan lebih dari 200 karakter", () => {
      expect(
        validateOrder(makeOrder({ note: "a".repeat(201) }), NOW).note,
      ).toBe(ERROR_MESSAGES.note);
    });
  });

  it("isValidOrder bernilai false saat masih ada error", () => {
    expect(isValidOrder(makeOrder({ method: "" }), NOW)).toBe(false);
    expect(isValidOrder(makeOrder({ items: { m1: 9 } }), NOW)).toBe(false);
  });
});
