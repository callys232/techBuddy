"use client";

import { useId, useState, useSyncExternalStore } from "react";
import { IconPlus, IconPrinter, IconTrash } from "@tabler/icons-react";
import { addVat, fmtNaira, removeVat, VAT_RATE } from "@/lib/tax/nigeria";
import { MoneyInput, Stat, Toggle } from "@/components/tools/MoneyInput";

interface Item { id: number; desc: string; qty: number; price: number }

/* Receipt number and date come from the visitor's clock, so they're read on
   the client only (the server renders blanks), avoiding a hydration mismatch. */
const SERVER_META = { number: "", date: "" };
let meta: typeof SERVER_META | null = null;
const receiptMeta = () =>
  (meta ??= { number: `R-${Date.now().toString().slice(-6)}`, date: new Date().toLocaleDateString("en-NG", { day: "numeric", month: "long", year: "numeric" }) });
const noSubscribe = () => () => {};

const field = "h-11 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] px-3 text-[15px] text-[var(--ink)] placeholder:text-[var(--ink-faint)] focus:border-[var(--brand)] focus:outline-none";

function TextField({ label, value, onChange, placeholder }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string }) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-[13.5px] font-semibold text-[var(--ink)]">{label}</label>
      <input id={id} value={value} maxLength={120} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className={field} />
    </div>
  );
}

function VatCalculator() {
  const [amount, setAmount] = useState(10_000);
  const [mode, setMode] = useState<"add" | "remove">("add");
  const r = mode === "add" ? addVat(amount) : removeVat(amount);
  return (
    <section className="card space-y-5 p-6">
      <h2 className="font-display text-xl text-[var(--ink)]">VAT calculator</h2>
      <div role="radiogroup" aria-label="Add or remove VAT" className="grid grid-cols-2 gap-2.5">
        {([["add", "Add 7.5% VAT"], ["remove", "Take VAT out"]] as const).map(([id, label]) => (
          <button key={id} type="button" role="radio" aria-checked={mode === id} onClick={() => setMode(id)}
            className={`rounded-xl border px-4 py-3 text-[14px] font-medium ${mode === id ? "border-[var(--brand)] bg-[var(--brand)]/10 text-[var(--brand)]" : "border-[var(--border)] text-[var(--ink-muted)] hover:border-[var(--brand)]/50"}`}>
            {label}
          </button>
        ))}
      </div>
      <MoneyInput label={mode === "add" ? "Price before VAT" : "Price including VAT"} value={amount} onChange={setAmount} />
      <div className="grid grid-cols-3 gap-4 border-t border-[var(--border)] pt-5" aria-live="polite">
        <Stat label="Before VAT" value={fmtNaira(r.net)} />
        <Stat label="VAT 7.5%" value={fmtNaira(r.vat)} />
        <Stat label="Total" value={fmtNaira(r.gross)} />
      </div>
    </section>
  );
}

function Receipt() {
  const [biz, setBiz] = useState({ name: "", contact: "", customer: "", method: "Bank transfer", note: "Thank you for your business." });
  const [items, setItems] = useState<Item[]>([{ id: 1, desc: "", qty: 1, price: 0 }]);
  const [vat, setVat] = useState(false);
  const { number, date } = useSyncExternalStore(noSubscribe, receiptMeta, () => SERVER_META);
  const setB = (k: keyof typeof biz) => (v: string) => setBiz((b) => ({ ...b, [k]: v }));
  const setItem = (id: number, patch: Partial<Item>) => setItems((list) => list.map((it) => (it.id === id ? { ...it, ...patch } : it)));

  const subtotal = items.reduce((s, it) => s + it.qty * it.price, 0);
  const vatAmount = vat ? subtotal * VAT_RATE : 0;
  const total = subtotal + vatAmount;
  const filled = items.filter((it) => it.desc.trim() || it.price > 0);

  return (
    <section className="space-y-6">
      <h2 className="font-display text-xl text-[var(--ink)]">Receipt maker</h2>
      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[1fr_380px] [&>*]:min-w-0">
        <div className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField label="Your business name" value={biz.name} onChange={setB("name")} placeholder="Ada's Kitchen" />
            <TextField label="Phone, email or address" value={biz.contact} onChange={setB("contact")} placeholder="0803 123 4567 · Ikeja" />
            <TextField label="Customer (optional)" value={biz.customer} onChange={setB("customer")} />
            <TextField label="Paid by" value={biz.method} onChange={setB("method")} />
          </div>

          <div className="space-y-3">
            <p className="text-[13.5px] font-semibold text-[var(--ink)]">Items</p>
            {items.map((it, i) => (
              <div key={it.id} className="grid grid-cols-[1fr_70px_120px_40px] gap-2">
                <input aria-label={`Item ${i + 1} description`} value={it.desc} maxLength={80} onChange={(e) => setItem(it.id, { desc: e.target.value })} placeholder="Description" className={field} />
                <input aria-label={`Item ${i + 1} quantity`} inputMode="numeric" value={it.qty || ""} onChange={(e) => setItem(it.id, { qty: Math.min(Number(e.target.value.replace(/\D/g, "")) || 0, 99_999) })} placeholder="Qty" className={field} />
                <input aria-label={`Item ${i + 1} unit price in naira`} inputMode="decimal" value={it.price ? it.price.toLocaleString("en-NG") : ""} onChange={(e) => setItem(it.id, { price: Math.min(Number(e.target.value.replace(/[^\d.]/g, "")) || 0, 10_000_000_000) })} placeholder="₦ each" className={field} />
                <button type="button" aria-label={`Remove item ${i + 1}`} disabled={items.length === 1} onClick={() => setItems((l) => l.filter((x) => x.id !== it.id))}
                  className="flex h-11 items-center justify-center rounded-xl text-[var(--ink-faint)] hover:text-[var(--bad)] disabled:opacity-30">
                  <IconTrash size={17} />
                </button>
              </div>
            ))}
            {items.length < 30 && (
              <button type="button" onClick={() => setItems((l) => [...l, { id: Math.max(...l.map((x) => x.id)) + 1, desc: "", qty: 1, price: 0 }])} className="btn-ghost h-10 px-4 text-[13px]">
                <IconPlus size={15} /> Add item
              </button>
            )}
          </div>

          <Toggle label="Add 7.5% VAT" hint="Only if your business is registered to charge VAT." checked={vat} onChange={setVat} />
          <TextField label="Note at the bottom" value={biz.note} onChange={setB("note")} />
        </div>

        <div className="space-y-3 lg:sticky lg:top-24">
          {/* The only part of the page that prints (see .print-area in globals.css). */}
          <div className="print-area rounded-xl bg-white p-6 text-[13px] text-gray-900 shadow-sm">
            <p className="text-lg font-bold">{biz.name || "Your business"}</p>
            {biz.contact && <p className="text-gray-600">{biz.contact}</p>}
            <div className="mt-4 flex justify-between border-b border-gray-200 pb-3 text-gray-600">
              <span>Receipt {number}</span><span>{date}</span>
            </div>
            {biz.customer && <p className="mt-3">Received from: <strong>{biz.customer}</strong></p>}
            <table className="mt-3 w-full">
              <tbody>
                {(filled.length ? filled : items).map((it) => (
                  <tr key={it.id} className="border-b border-gray-100">
                    <td className="py-1.5">{it.desc || "Item"}{it.qty > 1 ? ` × ${it.qty}` : ""}</td>
                    <td className="py-1.5 text-right">{fmtNaira(it.qty * it.price)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="mt-3 space-y-1 text-right">
              {vat && <p className="text-gray-600">Subtotal {fmtNaira(subtotal)}</p>}
              {vat && <p className="text-gray-600">VAT 7.5% {fmtNaira(vatAmount)}</p>}
              <p className="text-base font-bold">Total paid {fmtNaira(total)}</p>
              {biz.method && <p className="text-gray-600">Paid by {biz.method}</p>}
            </div>
            {biz.note && <p className="mt-4 border-t border-gray-200 pt-3 text-center text-gray-600">{biz.note}</p>}
          </div>
          <button type="button" onClick={() => window.print()} className="btn-primary h-12 w-full text-[15px]">
            <IconPrinter size={17} /> Print or save as PDF
          </button>
          <p className="text-center text-[12.5px] text-[var(--ink-faint)]">Choose &ldquo;Save as PDF&rdquo; in the print window to send it on WhatsApp or email.</p>
        </div>
      </div>
    </section>
  );
}

export function VatReceiptMaker() {
  return (
    <div className="space-y-12">
      <VatCalculator />
      <Receipt />
    </div>
  );
}
