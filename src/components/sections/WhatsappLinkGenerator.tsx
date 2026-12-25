"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import QRCode from "qrcode";
import { IconBrandWhatsapp, IconCheck, IconCopy, IconDownload, IconExternalLink } from "@tabler/icons-react";

const COUNTRIES = [
  { code: "234", label: "Nigeria (+234)" },
  { code: "233", label: "Ghana (+233)" },
  { code: "254", label: "Kenya (+254)" },
  { code: "27", label: "South Africa (+27)" },
  { code: "44", label: "United Kingdom (+44)" },
  { code: "1", label: "US / Canada (+1)" },
  { code: "", label: "Other: I'll type the country code" },
];

/** Digits only, with the country code in front and any leading 0 of a local number dropped. */
export function toWaNumber(country: string, raw: string): string {
  let d = raw.replace(/\D/g, "");
  if (!country) return d;
  if (d.startsWith(country) && d.length > country.length + 6) return d; // already international
  d = d.replace(/^0+/, "");
  return country + d;
}

export function WhatsappLinkGenerator() {
  const ids = { country: useId(), phone: useId(), msg: useId() };
  const [country, setCountry] = useState("234");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("Hi! I saw your page and I'd like to order.");
  const [copied, setCopied] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const number = toWaNumber(country, phone);
  const valid = number.length >= 10 && number.length <= 15;
  const link = valid ? `https://wa.me/${number}${message.trim() ? `?text=${encodeURIComponent(message.trim())}` : ""}` : "";

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (!link) {
      canvas.getContext("2d")?.clearRect(0, 0, canvas.width, canvas.height);
      return;
    }
    QRCode.toCanvas(canvas, link, { width: 240, margin: 2, color: { dark: "#075E54", light: "#FFFFFF" } }).catch(() => null);
  }, [link]);

  const copy = async () => {
    try { await navigator.clipboard.writeText(link); } catch { window.prompt("Copy this link:", link); return; }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const downloadQr = () => {
    if (!canvasRef.current) return;
    const a = document.createElement("a");
    a.href = canvasRef.current.toDataURL("image/png");
    a.download = "whatsapp-qr.png";
    a.click();
  };

  return (
    <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[1fr_340px] [&>*]:min-w-0">
      <div className="space-y-5">
        <div className="grid gap-4 sm:grid-cols-[200px_1fr]">
          <div>
            <label htmlFor={ids.country} className="mb-2 block text-[14px] font-semibold text-[var(--ink)]">Country</label>
            <select id={ids.country} value={country} onChange={(e) => setCountry(e.target.value)}
              className="h-12 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] px-3 text-[15px] text-[var(--ink)] focus:border-[var(--brand)] focus:outline-none">
              {COUNTRIES.map((c) => <option key={c.label} value={c.code}>{c.label}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor={ids.phone} className="mb-2 block text-[14px] font-semibold text-[var(--ink)]">Your WhatsApp number</label>
            <input id={ids.phone} type="tel" inputMode="tel" autoComplete="tel" value={phone} onChange={(e) => setPhone(e.target.value)}
              placeholder={country === "234" ? "0803 123 4567" : "Phone number"}
              className="h-12 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] px-4 text-[16px] text-[var(--ink)] placeholder:text-[var(--ink-faint)] focus:border-[var(--brand)] focus:outline-none" />
          </div>
        </div>
        {phone && !valid && <p className="text-[13px] text-[var(--bad)]">That doesn&apos;t look like a full phone number yet.</p>}

        <div>
          <label htmlFor={ids.msg} className="mb-2 block text-[14px] font-semibold text-[var(--ink)]">Message that appears ready to send (optional)</label>
          <textarea id={ids.msg} rows={3} maxLength={500} value={message} onChange={(e) => setMessage(e.target.value)}
            className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] px-4 py-3 text-[15px] text-[var(--ink)] focus:border-[var(--brand)] focus:outline-none" />
          <p className="mt-1.5 text-[12.5px] text-[var(--ink-faint)]">Customers can edit it before sending. Nothing you type here leaves your browser.</p>
        </div>

        {link && (
          <div className="card-quiet space-y-3 p-5">
            <p className="text-[12.5px] uppercase tracking-wide text-[var(--ink-faint)]">Your link</p>
            <p className="break-all font-mono text-[13.5px] text-[var(--ink)]">{link}</p>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={copy} className="btn-primary h-11 px-5 text-[14px]">
                {copied ? <><IconCheck size={16} /> Copied</> : <><IconCopy size={16} /> Copy link</>}
              </button>
              <a href={link} target="_blank" rel="noopener noreferrer" className="btn-ghost h-11 px-5 text-[14px]">
                <IconExternalLink size={16} /> Test it
              </a>
            </div>
            <p className="text-[12.5px] text-[var(--ink-muted)]">Put it in your Instagram bio, on your website button, or in a Google Business profile.</p>
          </div>
        )}
      </div>

      <div className="card space-y-4 p-6 text-center lg:sticky lg:top-24">
        <p className="flex items-center justify-center gap-2 font-semibold text-[var(--ink)]"><IconBrandWhatsapp size={18} className="text-[#25D366]" /> QR code</p>
        <div className={`mx-auto w-fit rounded-xl bg-white p-2 transition-opacity ${link ? "" : "opacity-15"}`}>
          <canvas ref={canvasRef} width={240} height={240} aria-label={link ? "QR code for your WhatsApp link" : "QR code appears once you add your number"} role="img" />
        </div>
        {!link && <p className="text-[13px] text-[var(--ink-faint)]">Add your number to make the QR code.</p>}
        <button type="button" onClick={downloadQr} disabled={!link} className="btn-ghost h-11 w-full text-[14px] disabled:opacity-50">
          <IconDownload size={16} /> Download PNG
        </button>
        <p className="text-[12.5px] text-[var(--ink-muted)]">Print it on your shop counter, packaging or flyers. Scanning opens a chat with you.</p>
        <p className="border-t border-[var(--border)] pt-4 text-[13px] text-[var(--ink-muted)]">
          Want replies to go out automatically? <Link href="/tools/whatsapp-bot-builder" className="text-[var(--brand)] hover:underline">Design a WhatsApp bot</Link>.
        </p>
      </div>
    </div>
  );
}
