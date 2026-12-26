import { isDeliveryTimeAllowed, isEventDateAllowed } from "./date";
import {
  MAX_PORTIONS,
  MIN_PORTIONS,
  calculateOrderTotals,
  hasValidQuantities,
} from "./menu";

export type OrderMethod = "delivery" | "pickup";

export type OrderDraft = {
  items: Record<string, number>;
  name: string;
  date: string;
  time: string;
  method: OrderMethod | "";
  address?: string;
  note?: string;
};

export type Order = Omit<OrderDraft, "method"> & {
  method: OrderMethod;
};

export type OrderField =
  | "items"
  | "name"
  | "date"
  | "time"
  | "method"
  | "address"
  | "note";

export type OrderErrors = Partial<Record<OrderField, string>>;

export const ERROR_MESSAGES = {
  itemsInvalid: "Jumlah porsi tidak valid.",
  itemsMin: "Minimal pesanan 10 porsi.",
  itemsMax: "Maksimal 500 porsi per pesanan.",
  name: "Tulis nama pemesan.",
  date: "Pilih tanggal paling cepat lusa.",
  time: "Jam antar antara 07.00 dan 18.00.",
  method: "Pilih salah satu.",
  address: "Tulis alamat lengkap.",
  note: "Catatan terlalu panjang.",
} as const;

export function validateOrder(
  order: OrderDraft,
  now: Date = new Date(),
): OrderErrors {
  const errors: OrderErrors = {};

  if (!hasValidQuantities(order.items)) {
    errors.items = ERROR_MESSAGES.itemsInvalid;
  } else {
    const { portions } = calculateOrderTotals(order.items);

    if (portions < MIN_PORTIONS) {
      errors.items = ERROR_MESSAGES.itemsMin;
    } else if (portions > MAX_PORTIONS) {
      errors.items = ERROR_MESSAGES.itemsMax;
    }
  }

  const name = order.name.trim();
  if (name.length < 2 || name.length > 60) {
    errors.name = ERROR_MESSAGES.name;
  }

  if (!isEventDateAllowed(order.date, now)) {
    errors.date = ERROR_MESSAGES.date;
  }

  if (!isDeliveryTimeAllowed(order.time)) {
    errors.time = ERROR_MESSAGES.time;
  }

  if (order.method !== "delivery" && order.method !== "pickup") {
    errors.method = ERROR_MESSAGES.method;
  }

  if (order.method === "delivery") {
    const address = order.address?.trim() ?? "";

    if (address.length < 10 || address.length > 200) {
      errors.address = ERROR_MESSAGES.address;
    }
  }

  const note = order.note?.trim() ?? "";
  if (note.length > 200) {
    errors.note = ERROR_MESSAGES.note;
  }

  return errors;
}

export function isValidOrder(
  order: OrderDraft,
  now: Date = new Date(),
): order is Order {
  return Object.keys(validateOrder(order, now)).length === 0;
}
