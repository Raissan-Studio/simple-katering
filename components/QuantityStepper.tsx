import type { ChangeEvent } from "react";

import { MAX_PORTIONS } from "@/lib/menu";

type QuantityStepperProps = {
  itemId: string;
  itemName: string;
  value: number;
  totalPortions: number;
  onChange: (value: number) => void;
  describedBy?: string;
};

export function parseQuantityInput(raw: string): number | null {
  if (raw === "") {
    return 0;
  }

  if (!/^\d+$/.test(raw)) {
    return null;
  }

  const value = Number(raw);
  return Number.isSafeInteger(value) ? value : null;
}

export function QuantityStepper({
  itemId,
  itemName,
  value,
  totalPortions,
  onChange,
  describedBy,
}: QuantityStepperProps) {
  const inputId = `portion-${itemId}`;
  const decrementDisabled = value <= 0;
  const incrementDisabled = totalPortions >= MAX_PORTIONS;

  function handleInputChange(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const nextValue = input.validity.badInput
      ? null
      : parseQuantityInput(input.value);

    if (nextValue === null) {
      input.value = String(value);
      return;
    }

    onChange(nextValue);
  }

  return (
    <div className="inline-flex items-center">
      <button
        type="button"
        aria-label={`Kurangi porsi ${itemName}`}
        disabled={decrementDisabled}
        onClick={() => onChange(Math.max(0, value - 1))}
        className="relative inline-flex h-11 w-11 items-center justify-center rounded-l-control border border-control bg-bg text-xl leading-none font-semibold text-text transition-colors duration-150 hover:bg-surface focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:cursor-not-allowed disabled:bg-surface disabled:text-control disabled:hover:bg-surface"
      >
        <span aria-hidden="true">−</span>
      </button>
      <label htmlFor={inputId} className="sr-only">
        Jumlah porsi {itemName}
      </label>
      <input
        id={inputId}
        name={`portion-${itemId}`}
        type="number"
        inputMode="numeric"
        min={0}
        max={MAX_PORTIONS}
        step={1}
        value={value}
        onChange={handleInputChange}
        aria-describedby={describedBy}
        className="portion-input relative -mx-px h-11 w-14 rounded-none border border-control bg-bg text-center text-base leading-6 font-semibold tabular-nums text-text transition-colors duration-150 focus:z-10 focus:outline-2 focus:outline-offset-2 focus:outline-focus"
      />
      <button
        type="button"
        aria-label={`Tambah porsi ${itemName}`}
        disabled={incrementDisabled}
        onClick={() => {
          if (totalPortions < MAX_PORTIONS) {
            onChange(value + 1);
          }
        }}
        className="relative inline-flex h-11 w-11 items-center justify-center rounded-r-control border border-control bg-bg text-xl leading-none font-semibold text-text transition-colors duration-150 hover:bg-surface focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:cursor-not-allowed disabled:bg-surface disabled:text-control disabled:hover:bg-surface"
      >
        <span aria-hidden="true">+</span>
      </button>
    </div>
  );
}
