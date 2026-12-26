"use client";

import { useEffect, useRef, useState } from "react";

import { formatDeliveryTime, formatEventDate } from "@/lib/date";
import {
  METHOD_LABELS,
  buildWhatsAppUrl,
  formatOrderMessage,
} from "@/lib/format-message";
import { calculateOrderTotals, formatRupiah, getOrderLines } from "@/lib/menu";
import type { Order } from "@/lib/validate";

type CopyStatus = "idle" | "success" | "error";

type OrderSummaryProps = {
  order: Order;
  onEdit: () => void;
};

const DETAIL_ROW_CLASS =
  "grid grid-cols-[6rem_minmax(0,1fr)] items-baseline gap-3 border-b border-line py-3 last:border-b-0";
const DETAIL_LABEL_CLASS = "text-sm leading-5 text-muted";
const SECONDARY_BUTTON_CLASS =
  "inline-flex h-12 items-center justify-center rounded-control border border-primary bg-bg px-4 text-base leading-6 font-semibold text-primary transition-colors duration-150 hover:border-primary-hover hover:text-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus";
const PRIMARY_LINK_CLASS =
  "flex h-12 w-full items-center justify-center rounded-control bg-primary px-4 text-center text-base leading-6 font-semibold text-on-primary transition-colors duration-150 hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus";

export function OrderSummary({ order, onEdit }: OrderSummaryProps) {
  const [copyStatus, setCopyStatus] = useState<CopyStatus>("idle");
  const headingRef = useRef<HTMLHeadingElement>(null);
  const messageRef = useRef<HTMLTextAreaElement>(null);

  const message = formatOrderMessage(order);
  const whatsappUrl = buildWhatsAppUrl(message);
  const lines = getOrderLines(order.items);
  const totals = calculateOrderTotals(order.items);
  const name = order.name.trim();
  const address = order.address?.trim() ?? "";
  const note = order.note?.trim() || "-";

  useEffect(() => {
    window.scrollTo(0, 0);
    headingRef.current?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    if (copyStatus === "error") {
      messageRef.current?.focus();
      messageRef.current?.select();
    }
  }, [copyStatus]);

  async function handleCopy() {
    try {
      if (!navigator.clipboard?.writeText) {
        throw new Error("Clipboard tidak tersedia");
      }

      await navigator.clipboard.writeText(message);
      setCopyStatus("success");
    } catch {
      setCopyStatus("error");
    }
  }

  return (
    <section
      aria-labelledby="summary-heading"
      className="border-t border-line pt-8"
    >
      <div className="flex items-center justify-between gap-3">
        <h2
          id="summary-heading"
          ref={headingRef}
          tabIndex={-1}
          className="text-xl leading-7 font-bold text-text focus:outline-none"
        >
          Ringkasan pesanan
        </h2>
        <button
          type="button"
          onClick={onEdit}
          className={`${SECONDARY_BUTTON_CLASS} shrink-0`}
        >
          Ubah
        </button>
      </div>

      <dl className="mt-4 border-y border-line">
        <div className={DETAIL_ROW_CLASS}>
          <dt className={DETAIL_LABEL_CLASS}>Nama</dt>
          <dd className="min-w-0 text-base leading-6 break-words text-text">
            {name}
          </dd>
        </div>

        <div className={DETAIL_ROW_CLASS}>
          <dt className={DETAIL_LABEL_CLASS}>Tanggal</dt>
          <dd className="min-w-0 text-base leading-6 break-words text-text">
            {formatEventDate(order.date)}
          </dd>
        </div>

        <div className={DETAIL_ROW_CLASS}>
          <dt className={DETAIL_LABEL_CLASS}>Jam</dt>
          <dd className="min-w-0 text-base leading-6 text-text">
            {formatDeliveryTime(order.time)} WIB
          </dd>
        </div>

        <div className={DETAIL_ROW_CLASS}>
          <dt className={DETAIL_LABEL_CLASS}>Cara terima</dt>
          <dd className="min-w-0 text-base leading-6 text-text">
            {METHOD_LABELS[order.method]}
          </dd>
        </div>

        {order.method === "delivery" ? (
          <div className={DETAIL_ROW_CLASS}>
            <dt className={DETAIL_LABEL_CLASS}>Alamat</dt>
            <dd className="min-w-0 text-base leading-6 break-words whitespace-pre-line text-text">
              {address}
            </dd>
          </div>
        ) : null}

        <div className="border-b border-line py-3">
          <dt className={DETAIL_LABEL_CLASS}>Menu</dt>
          <dd className="mt-2">
            <ul className="space-y-2">
              {lines.map((line) => (
                <li
                  key={line.item.id}
                  className="flex items-baseline justify-between gap-3"
                >
                  <span className="min-w-0 text-base leading-6 break-words text-text">
                    {line.item.name} × {line.quantity}
                  </span>
                  <span className="shrink-0 text-base leading-6 font-semibold tabular-nums text-text">
                    {formatRupiah(line.subtotal)}
                  </span>
                </li>
              ))}
            </ul>
          </dd>
        </div>

        <div className={DETAIL_ROW_CLASS}>
          <dt className="text-sm leading-5 font-semibold text-text">Total</dt>
          <dd className="min-w-0 text-right">
            <span className="block text-base leading-6 font-bold tabular-nums text-text">
              {totals.portions} porsi · {formatRupiah(totals.total)}
            </span>
            <span className="mt-0.5 block text-sm leading-5 text-muted">
              Belum termasuk ongkir.
            </span>
          </dd>
        </div>

        <div className={DETAIL_ROW_CLASS}>
          <dt className={DETAIL_LABEL_CLASS}>Catatan</dt>
          <dd className="min-w-0 text-base leading-6 break-words whitespace-pre-line text-text">
            {note}
          </dd>
        </div>
      </dl>

      <div className="mt-8 space-y-3">
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={PRIMARY_LINK_CLASS}
        >
          Kirim lewat WhatsApp
          <span className="sr-only"> (membuka tab baru)</span>
        </a>
        <button
          type="button"
          onClick={handleCopy}
          className={`${SECONDARY_BUTTON_CLASS} w-full`}
        >
          Salin pesanan
        </button>
      </div>

      <div aria-live="polite" className="mt-3 min-h-5 text-sm leading-5">
        {copyStatus === "success" ? (
          <p className="text-primary">Tersalin. Tempel di chat.</p>
        ) : null}
        {copyStatus === "error" ? (
          <p id="copy-error" className="text-error">
            Belum bisa menyalin. Blok teksnya lalu salin manual.
          </p>
        ) : null}
      </div>

      {copyStatus === "error" ? (
        <div className="mt-4">
          <label
            htmlFor="order-message"
            className="block text-sm leading-5 font-semibold text-text"
          >
            Teks pesanan
          </label>
          <textarea
            id="order-message"
            ref={messageRef}
            readOnly
            rows={10}
            value={message}
            aria-describedby="copy-error"
            className="mt-2 block w-full resize-y rounded-control border border-control bg-surface px-3 py-3 text-base leading-6 text-text focus:outline-2 focus:outline-offset-2 focus:outline-focus"
          />
        </div>
      ) : null}
    </section>
  );
}
