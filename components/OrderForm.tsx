"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";

import { getMinimumOrderDate } from "@/lib/date";
import {
  MAX_PORTIONS,
  MENU_ITEMS,
  MIN_PORTIONS,
  calculateOrderTotals,
  formatRupiah,
} from "@/lib/menu";
import {
  ERROR_MESSAGES,
  isValidOrder,
  validateOrder,
  type Order,
  type OrderDraft,
  type OrderErrors,
  type OrderField,
  type OrderMethod,
} from "@/lib/validate";

import { MenuList } from "./MenuList";
import { OrderSummary } from "./OrderSummary";

const METHOD_OPTIONS: readonly { value: OrderMethod; label: string }[] = [
  { value: "delivery", label: "Diantar" },
  { value: "pickup", label: "Ambil sendiri" },
];

const FIELD_ORDER: readonly OrderField[] = [
  "items",
  "name",
  "date",
  "time",
  "method",
  "address",
  "note",
];

const FIELD_FOCUS_IDS: Record<OrderField, string> = {
  items: `portion-${MENU_ITEMS[0].id}`,
  name: "name",
  date: "date",
  time: "time",
  method: "method-delivery",
  address: "address",
  note: "note",
};

const LABEL_CLASS = "block text-sm leading-5 font-semibold text-text";
const ERROR_CLASS = "mt-2 text-sm leading-5 text-error";

function createInitialOrder(): OrderDraft {
  return {
    items: Object.fromEntries(MENU_ITEMS.map((item) => [item.id, 0])),
    name: "",
    date: "",
    time: "",
    method: "",
    address: "",
    note: "",
  };
}

function controlClass(hasError: boolean): string {
  return [
    "block w-full rounded-control border bg-bg px-3 text-base leading-6 transition-colors duration-150 focus:outline-2 focus:outline-offset-2 focus:outline-focus",
    hasError ? "border-error text-error" : "border-control text-text",
  ].join(" ");
}

function focusFirstError(errors: OrderErrors) {
  const firstField = FIELD_ORDER.find((field) => errors[field]);

  if (!firstField) {
    return;
  }

  document.getElementById(FIELD_FOCUS_IDS[firstField])?.focus();
}

export function OrderForm() {
  const [order, setOrder] = useState<OrderDraft>(createInitialOrder);
  const [errors, setErrors] = useState<OrderErrors>({});
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [summaryOrder, setSummaryOrder] = useState<Order | null>(null);
  const shouldFocusFormHeading = useRef(false);
  const menuHeadingRef = useRef<HTMLHeadingElement>(null);

  const setDateInputRef = useCallback((node: HTMLInputElement | null) => {
    if (node) {
      node.min = getMinimumOrderDate();
    }
  }, []);

  useEffect(() => {
    if (summaryOrder === null && shouldFocusFormHeading.current) {
      shouldFocusFormHeading.current = false;
      window.scrollTo(0, 0);
      menuHeadingRef.current?.focus({ preventScroll: true });
    }
  }, [summaryOrder]);

  const totals = calculateOrderTotals(order.items);
  const shortfall = Math.max(0, MIN_PORTIONS - totals.portions);
  const isOverMaximum = totals.portions > MAX_PORTIONS;

  function updateOrder(nextOrder: OrderDraft) {
    setOrder(nextOrder);

    if (hasSubmitted) {
      setErrors(validateOrder(nextOrder, new Date()));
    }
  }

  function updateField(
    field: "name" | "date" | "time" | "address" | "note",
    value: string,
  ) {
    updateOrder({ ...order, [field]: value });
  }

  function handleQuantityChange(id: string, quantity: number) {
    updateOrder({
      ...order,
      items: { ...order.items, [id]: quantity },
    });
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const now = new Date();
    const nextErrors = validateOrder(order, now);
    setErrors(nextErrors);
    setHasSubmitted(true);

    if (Object.keys(nextErrors).length > 0) {
      focusFirstError(nextErrors);
      return;
    }

    if (isValidOrder(order, now)) {
      setSummaryOrder(order);
    }
  }

  function handleEdit() {
    shouldFocusFormHeading.current = true;
    setErrors({});
    setHasSubmitted(false);
    setSummaryOrder(null);
  }

  if (summaryOrder) {
    return <OrderSummary order={summaryOrder} onEdit={handleEdit} />;
  }

  return (
    <form
      id="order-form"
      noValidate
      autoComplete="off"
      onSubmit={handleSubmit}
    >
      <section
        aria-labelledby="menu-heading"
        className="border-t border-line pt-8"
      >
        <h2
          id="menu-heading"
          ref={menuHeadingRef}
          tabIndex={-1}
          className="text-xl leading-7 font-bold text-text focus:outline-none"
        >
          1. Pilih menu
        </h2>
        <MenuList
          items={MENU_ITEMS}
          quantities={order.items}
          totalPortions={totals.portions}
          error={errors.items}
          onQuantityChange={handleQuantityChange}
        />
      </section>

      <section
        aria-labelledby="details-heading"
        className="mt-12 border-t border-line pt-8"
      >
        <h2
          id="details-heading"
          className="text-xl leading-7 font-bold text-text"
        >
          2. Detail acara
        </h2>
        <p className="mt-2 text-sm leading-5 text-muted">
          Ini demo. Pakai nama dan alamat rekaan.
        </p>

        <div className="mt-4 space-y-4">
          <div>
            <label htmlFor="name" className={LABEL_CLASS}>
              Nama pemesan
            </label>
            <input
              id="name"
              name="name"
              type="text"
              value={order.name}
              onChange={(event) => updateField("name", event.target.value)}
              required
              aria-invalid={errors.name ? true : undefined}
              aria-describedby={errors.name ? "name-error" : undefined}
              className={`${controlClass(Boolean(errors.name))} mt-2 h-12`}
            />
            {errors.name ? (
              <p id="name-error" className={ERROR_CLASS}>
                {errors.name}
              </p>
            ) : null}
          </div>

          <div>
            <label htmlFor="date" className={LABEL_CLASS}>
              Tanggal acara
            </label>
            <input
              ref={setDateInputRef}
              id="date"
              name="date"
              type="date"
              value={order.date}
              onChange={(event) => updateField("date", event.target.value)}
              required
              aria-invalid={errors.date ? true : undefined}
              aria-describedby={errors.date ? "date-error" : undefined}
              className={`${controlClass(Boolean(errors.date))} mt-2 h-12`}
            />
            {errors.date ? (
              <p id="date-error" className={ERROR_CLASS}>
                {errors.date}
              </p>
            ) : null}
          </div>

          <div>
            <label htmlFor="time" className={LABEL_CLASS}>
              Jam antar
            </label>
            <input
              id="time"
              name="time"
              type="time"
              value={order.time}
              min="07:00"
              max="18:00"
              onChange={(event) => updateField("time", event.target.value)}
              required
              aria-invalid={errors.time ? true : undefined}
              aria-describedby={errors.time ? "time-error" : undefined}
              className={`${controlClass(Boolean(errors.time))} mt-2 h-12`}
            />
            {errors.time ? (
              <p id="time-error" className={ERROR_CLASS}>
                {errors.time}
              </p>
            ) : null}
          </div>

          <fieldset
            aria-invalid={errors.method ? true : undefined}
            aria-describedby={errors.method ? "method-error" : undefined}
          >
            <legend className={LABEL_CLASS}>Cara terima</legend>
            <div className="mt-2 grid grid-cols-1 gap-3 min-[360px]:grid-cols-2">
              {METHOD_OPTIONS.map((option) => {
                const selected = order.method === option.value;

                return (
                  <label
                    key={option.value}
                    className={`flex min-h-12 cursor-pointer items-center gap-2 rounded-control border-2 px-2 transition-colors duration-150 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-focus ${
                      selected
                        ? "border-primary bg-surface"
                        : "border-control bg-bg hover:border-primary"
                    }`}
                  >
                    <input
                      id={`method-${option.value}`}
                      type="radio"
                      name="method"
                      value={option.value}
                      checked={selected}
                      onChange={() =>
                        updateOrder({ ...order, method: option.value })
                      }
                      required
                      aria-describedby={
                        errors.method ? "method-error" : undefined
                      }
                      className="h-5 w-5 shrink-0 accent-primary focus-visible:outline-none"
                    />
                    <span className="text-base leading-6 text-text">
                      {option.label}
                    </span>
                  </label>
                );
              })}
            </div>
            {errors.method ? (
              <p id="method-error" className={ERROR_CLASS}>
                {errors.method}
              </p>
            ) : null}
          </fieldset>

          {order.method !== "pickup" ? (
            <div>
              <label htmlFor="address" className={LABEL_CLASS}>
                Alamat
              </label>
              <textarea
                id="address"
                name="address"
                rows={3}
                value={order.address}
                onChange={(event) => updateField("address", event.target.value)}
                required={order.method === "delivery"}
                aria-invalid={errors.address ? true : undefined}
                aria-describedby={errors.address ? "address-error" : undefined}
                className={`${controlClass(Boolean(errors.address))} mt-2 min-h-24 resize-y py-3`}
              />
              {errors.address ? (
                <p id="address-error" className={ERROR_CLASS}>
                  {errors.address}
                </p>
              ) : null}
            </div>
          ) : null}

          <div>
            <label htmlFor="note" className={LABEL_CLASS}>
              Catatan{" "}
              <span className="font-normal text-muted">(opsional)</span>
            </label>
            <textarea
              id="note"
              name="note"
              rows={2}
              value={order.note}
              onChange={(event) => updateField("note", event.target.value)}
              aria-invalid={errors.note ? true : undefined}
              aria-describedby={errors.note ? "note-error" : undefined}
              className={`${controlClass(Boolean(errors.note))} mt-2 min-h-20 resize-y py-3`}
            />
            {errors.note ? (
              <p id="note-error" className={ERROR_CLASS}>
                {errors.note}
              </p>
            ) : null}
          </div>
        </div>
      </section>

      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-bg">
        <div className="px-4 md:px-6">
          <div className="mx-auto flex w-full max-w-[560px] items-center justify-between gap-2.5 pt-3 pb-[max(12px,env(safe-area-inset-bottom))]">
            <div
              aria-live="polite"
              aria-atomic="true"
              className="min-w-0 text-text"
            >
              <p className="text-base leading-6 font-semibold tabular-nums">
                {totals.portions} porsi · {formatRupiah(totals.total)}
              </p>
              <p className="mt-0.5 text-sm leading-5">
                {shortfall > 0 ? (
                  <>
                    <span className="font-semibold whitespace-nowrap text-error">
                      Kurang {shortfall} porsi
                      <span className="text-muted">{"\u00A0·"}</span>
                    </span>{" "}
                  </>
                ) : null}
                {isOverMaximum ? (
                  <>
                    <span className="font-semibold text-error">
                      {ERROR_MESSAGES.itemsMax}
                      <span className="text-muted">{"\u00A0·"}</span>
                    </span>{" "}
                  </>
                ) : null}
                <span className="text-muted">Belum termasuk ongkir.</span>
              </p>
            </div>
            <button
              type="submit"
              className="inline-flex h-12 shrink-0 items-center justify-center rounded-control bg-primary px-3 text-base leading-6 font-semibold whitespace-nowrap text-on-primary transition-colors duration-150 hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus sm:px-4"
            >
              Lihat ringkasan
            </button>
          </div>
        </div>
      </div>
    </form>
  );
}
