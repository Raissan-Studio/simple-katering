import { formatDeliveryTime, formatEventDate } from "./date";
import { calculateOrderTotals, formatRupiah, getOrderLines } from "./menu";
import type { Order } from "./validate";

export const METHOD_LABELS = {
  delivery: "Diantar",
  pickup: "Ambil sendiri",
} as const;

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/?text=${encodeURIComponent(message)}`;
}

export function formatOrderMessage(order: Order): string {
  const lines = [
    "PESANAN (SIMULASI) - Dapur Contoh",
    `Nama: ${order.name.trim()}`,
    `Tanggal: ${formatEventDate(order.date)}`,
    `Jam: ${formatDeliveryTime(order.time)} WIB`,
    `Terima: ${METHOD_LABELS[order.method]}`,
  ];

  if (order.method === "delivery") {
    lines.push(`Alamat: ${order.address?.trim() ?? ""}`);
  }

  lines.push("Menu:");

  for (const line of getOrderLines(order.items)) {
    lines.push(
      `- ${line.item.name} x ${line.quantity} = ${formatRupiah(line.subtotal)}`,
    );
  }

  const totals = calculateOrderTotals(order.items);
  const note = order.note?.trim();

  lines.push(
    `Total: ${totals.portions} porsi, ${formatRupiah(totals.total)} (belum termasuk ongkir)`,
    `Catatan: ${note || "-"}`,
  );

  return lines.join("\n");
}
