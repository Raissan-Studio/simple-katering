import { describe, expect, it } from "vitest";

import { buildWhatsAppUrl, formatOrderMessage } from "./format-message";
import type { Order } from "./validate";

function makeOrder(overrides: Partial<Order> = {}): Order {
  return {
    items: { m1: 2, m2: 5, m3: 3 },
    name: "Rina",
    date: "2026-12-28",
    time: "09:30",
    method: "delivery",
    address: "Jl. Melati No. 10, Bandung",
    note: "Tidak pedas",
    ...overrides,
  };
}

describe("formatOrderMessage", () => {
  it("memformat pesanan diantar sesuai urutan yang tetap", () => {
    expect(formatOrderMessage(makeOrder())).toBe(
      [
        "PESANAN (SIMULASI) - Dapur Contoh",
        "Nama: Rina",
        "Tanggal: Senin, 28 Desember 2026",
        "Jam: 09.30 WIB",
        "Terima: Diantar",
        "Alamat: Jl. Melati No. 10, Bandung",
        "Menu:",
        "- Nasi Ayam Bakar x 2 = Rp56.000",
        "- Nasi Kuning Komplet x 5 = Rp125.000",
        "- Snack Box x 3 = Rp54.000",
        "Total: 10 porsi, Rp235.000 (belum termasuk ongkir)",
        "Catatan: Tidak pedas",
      ].join("\n"),
    );
  });

  it("menghilangkan baris alamat untuk ambil sendiri", () => {
    const message = formatOrderMessage(
      makeOrder({
        items: { m3: 10 },
        name: "Budi",
        date: "2027-01-01",
        time: "18:00",
        method: "pickup",
        address: "Alamat ini tidak boleh ikut terkirim",
        note: undefined,
      }),
    );

    expect(message).toBe(
      [
        "PESANAN (SIMULASI) - Dapur Contoh",
        "Nama: Budi",
        "Tanggal: Jumat, 1 Januari 2027",
        "Jam: 18.00 WIB",
        "Terima: Ambil sendiri",
        "Menu:",
        "- Snack Box x 10 = Rp180.000",
        "Total: 10 porsi, Rp180.000 (belum termasuk ongkir)",
        "Catatan: -",
      ].join("\n"),
    );
    expect(message).not.toContain("Alamat:");
    expect(message).not.toContain("tidak boleh ikut terkirim");
  });

  it("mempertahankan karakter &, #, emoji, dan baris baru", () => {
    const message = formatOrderMessage(
      makeOrder({
        name: "Rina & Dito #1 🎉",
        address: "Jl. Mawar #2 & Gang 3\nRT 01/RW 02, Bandung",
        note: "Kue 🎂 & teh #manis\nTanpa es",
      }),
    );

    expect(message).toContain("Nama: Rina & Dito #1 🎉");
    expect(message).toContain("Alamat: Jl. Mawar #2 & Gang 3\nRT 01/RW 02, Bandung");
    expect(message).toContain("Catatan: Kue 🎂 & teh #manis\nTanpa es");
    expect(message).not.toContain("%26");
    expect(message).not.toContain("%23");
  });

  it("menghilangkan spasi di awal dan akhir isian teks", () => {
    const message = formatOrderMessage(
      makeOrder({
        name: "  Rina  ",
        address: "  Jl. Melati No. 10, Bandung  ",
        note: "  Tidak pedas  ",
      }),
    );

    expect(message).toContain("Nama: Rina\n");
    expect(message).toContain("Alamat: Jl. Melati No. 10, Bandung\n");
    expect(message).toContain("Catatan: Tidak pedas");
  });

  it("memakai tanda hubung untuk catatan kosong atau hanya spasi", () => {
    expect(formatOrderMessage(makeOrder({ note: "" }))).toMatch(
      /\nCatatan: -$/,
    );
    expect(formatOrderMessage(makeOrder({ note: "   \n  " }))).toMatch(
      /\nCatatan: -$/,
    );
  });

  it("mengikuti urutan menu dan mengabaikan jumlah nol", () => {
    const message = formatOrderMessage(
      makeOrder({
        items: { m3: 2, m2: 0, m1: 3 },
        note: undefined,
      }),
    );
    const menuSection = message.split("Menu:\n")[1].split("\nTotal:")[0];

    expect(menuSection).toBe(
      [
        "- Nasi Ayam Bakar x 3 = Rp84.000",
        "- Snack Box x 2 = Rp36.000",
      ].join("\n"),
    );
    expect(menuSection).not.toContain("Nasi Kuning Komplet");
    expect(message).toContain("Total: 5 porsi, Rp120.000 (belum termasuk ongkir)");
  });

  it("tidak menambahkan baris baru di akhir pesan", () => {
    const message = formatOrderMessage(makeOrder());

    expect(message.endsWith("\n")).toBe(false);
  });
});

describe("buildWhatsAppUrl", () => {
  it("membuat tautan wa.me dengan pesan ter-encode", () => {
    const message =
      "PESANAN (SIMULASI) - Dapur Contoh\nNama: Rina & Dito #1 🎉\nCatatan: Tanpa es";
    const url = buildWhatsAppUrl(message);

    expect(url.startsWith("https://wa.me/?text=")).toBe(true);
    expect(url).not.toContain("\n");
    expect(url).not.toContain(" ");
    expect(url).not.toContain("&Dito");
    expect(url).toContain("%26");
    expect(url).toContain("%23");
    expect(url).toContain("%0A");
    expect(decodeURIComponent(url.slice("https://wa.me/?text=".length))).toBe(
      message,
    );
  });

  it("meng-encode pesan hasil format pesanan", () => {
    const message = formatOrderMessage(makeOrder());
    const url = buildWhatsAppUrl(message);

    expect(decodeURIComponent(url.slice("https://wa.me/?text=".length))).toBe(
      message,
    );
  });
});
