export type MenuItem = {
  id: string;
  name: string;
  description: string;
  price: number;
};

export const MENU_ITEMS: readonly MenuItem[] = [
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
];

export const MIN_PORTIONS = 10;
export const MAX_PORTIONS = 500;

const MENU_IDS = new Set(MENU_ITEMS.map((item) => item.id));
const rupiahFormatter = new Intl.NumberFormat("id-ID", {
  maximumFractionDigits: 0,
});

export type OrderLine = {
  item: MenuItem;
  quantity: number;
  subtotal: number;
};

export type OrderTotals = {
  portions: number;
  total: number;
};

export function formatRupiah(amount: number): string {
  return `Rp${rupiahFormatter.format(amount)}`;
}

export function getOrderLines(
  items: Record<string, number>,
): OrderLine[] {
  return MENU_ITEMS.flatMap((item) => {
    const quantity = items[item.id] ?? 0;

    if (!Number.isInteger(quantity) || quantity <= 0) {
      return [];
    }

    return [{ item, quantity, subtotal: item.price * quantity }];
  });
}

export function calculateOrderTotals(
  items: Record<string, number>,
): OrderTotals {
  return getOrderLines(items).reduce<OrderTotals>(
    (totals, line) => ({
      portions: totals.portions + line.quantity,
      total: totals.total + line.subtotal,
    }),
    { portions: 0, total: 0 },
  );
}

export function hasValidQuantities(items: Record<string, number>): boolean {
  return Object.entries(items).every(
    ([id, quantity]) =>
      MENU_IDS.has(id) && Number.isInteger(quantity) && quantity >= 0,
  );
}
