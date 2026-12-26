import { describe, expect, it } from "vitest";

import {
  MENU_ITEMS,
  calculateOrderTotals,
  formatRupiah,
  getOrderLines,
  hasValidQuantities,
} from "./menu";

describe("MENU_ITEMS", () => {
  it("memuat tiga menu contoh dengan harga integer rupiah", () => {
    expect(MENU_ITEMS).toEqual([
      {
        id: "m1",
        name: "Nasi Ayam Bakar",
        description: "Nasi, ayam bakar, tahu, lalapan, sambal",
        price: 28000,
      },
      {
        id: "m2",
        name: "Nasi Kuning Komplet",
        description: "Nasi kuning, ayam suwir, telur, orek tempe",
        price: 25000,
      },
      {
        id: "m3",
        name: "Snack Box",
        description: "3 jenis kue dan air mineral",
        price: 18000,
      },
    ]);
    expect(MENU_ITEMS.every((item) => Number.isInteger(item.price))).toBe(true);
  });
});

describe("formatRupiah", () => {
  it("memformat rupiah tanpa desimal dan tanpa spasi setelah Rp", () => {
    expect(formatRupiah(0)).toBe("Rp0");
    expect(formatRupiah(28000)).toBe("Rp28.000");
    expect(formatRupiah(1250000)).toBe("Rp1.250.000");
  });
});

describe("getOrderLines", () => {
  it("mengikuti urutan menu dan mengabaikan jumlah nol", () => {
    const lines = getOrderLines({ m3: 2, m1: 3, m2: 0 });

    expect(lines).toEqual([
      {
        item: MENU_ITEMS[0],
        quantity: 3,
        subtotal: 84000,
      },
      {
        item: MENU_ITEMS[2],
        quantity: 2,
        subtotal: 36000,
      },
    ]);
  });

  it("mengabaikan kunci yang tidak ada di menu", () => {
    expect(getOrderLines({ m1: 1, lain: 5 })).toHaveLength(1);
  });
});

describe("calculateOrderTotals", () => {
  it("menghitung total porsi dan harga dari semua menu", () => {
    expect(calculateOrderTotals({ m1: 2, m2: 1, m3: 3 })).toEqual({
      portions: 6,
      total: 135000,
    });
  });

  it("mengembalikan nol untuk pesanan kosong", () => {
    expect(calculateOrderTotals({})).toEqual({ portions: 0, total: 0 });
  });
});

describe("hasValidQuantities", () => {
  it("menerima bilangan bulat nol atau lebih untuk menu yang dikenal", () => {
    expect(hasValidQuantities({ m1: 0, m2: 10 })).toBe(true);
    expect(hasValidQuantities({})).toBe(true);
  });

  it("menolak id asing, angka negatif, dan desimal", () => {
    expect(hasValidQuantities({ asing: 1 })).toBe(false);
    expect(hasValidQuantities({ m1: -1 })).toBe(false);
    expect(hasValidQuantities({ m1: 1.5 })).toBe(false);
    expect(hasValidQuantities({ m1: Number.NaN })).toBe(false);
  });
});
