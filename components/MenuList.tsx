import { formatRupiah, type MenuItem } from "@/lib/menu";
import { QuantityStepper } from "./QuantityStepper";

type MenuListProps = {
  items: readonly MenuItem[];
  quantities: Record<string, number>;
  totalPortions: number;
  error?: string;
  onQuantityChange: (id: string, quantity: number) => void;
};

export function MenuList({
  items,
  quantities,
  totalPortions,
  error,
  onQuantityChange,
}: MenuListProps) {
  return (
    <div
      role="group"
      aria-labelledby="menu-heading"
      aria-describedby={error ? "items-error" : undefined}
      className="mt-3"
    >
      <ul className="-mx-3 divide-y divide-line border-y border-line">
        {items.map((item) => {
          const quantity = quantities[item.id] ?? 0;

          return (
            <li
              key={item.id}
              className={`px-3 py-5 transition-colors duration-150 ${
                quantity > 0 ? "bg-surface" : "bg-bg"
              }`}
            >
              <div className="flex items-baseline justify-between gap-3">
                <h3 className="text-base leading-6 font-semibold text-text">
                  {item.name}
                </h3>
                <p className="shrink-0 text-base leading-6 font-semibold tabular-nums text-text">
                  {formatRupiah(item.price)}
                </p>
              </div>
              <p className="mt-1 text-sm leading-5 text-muted">
                {item.description}
              </p>
              <div className="mt-4 flex justify-end">
                <QuantityStepper
                  itemId={item.id}
                  itemName={item.name}
                  value={quantity}
                  totalPortions={totalPortions}
                  describedBy={error ? "items-error" : undefined}
                  onChange={(value) => onQuantityChange(item.id, value)}
                />
              </div>
            </li>
          );
        })}
      </ul>
      {error ? (
        <p id="items-error" className="mt-3 text-sm leading-5 text-error">
          {error}
        </p>
      ) : null}
    </div>
  );
}
