
"use client";

import { useState } from "react";
import Link from "next/link";
import { Lock, Send, Check, AlertCircle } from "lucide-react";

/**
 * Kotak suara anonim inline di halaman utama Girls' Space & Boys' Space,
 * terhubung langsung ke endpoint /api/ngl -> tabel public.ngl_messages.
 */
export default function QuickNglBox({ space = "girls" }) {
  const isGirls = space === "girls";
  const [message, setMessage] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    if (loading) return;

    setErrorMsg("");
    setSent(false);
    const trimmed = message.trim();

    if (!trimmed) {
      setErrorMsg("Pesan masih kosong. Tulis dulu ya.");
      return;
    }
    if (trimmed.length > 280) {
      setErrorMsg("Pesan maksimal 280 karakter.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/ngl", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          space,
          message: trimmed,
          website: honeypot,
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        setErrorMsg(data.error || "Gagal mengirim pesan. Coba lagi nanti.");
        return;
      }

      setSent(true);
      setMessage("");
    } catch {
      setErrorMsg("Gagal terhubung ke server. Coba lagi nanti.");
    } finally {
      setLoading(false);
    }
  }

  const inputId = `${space}-quick-ngl`;
  const honeypotId = `${space}-quick-ngl-website`;

  if (isGirls) {
    return (
      <div className="bg-girls-pink border-[1.5px] border-girls-plum rounded-xl p-5 shadow-[3px_3px_0px_#C2185B] flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-surface-card border border-girls-plum text-girls-plum">
            <Lock size={12} />
            <span>KOTAK SUARA ANONIM · NGL</span>
          </span>
          <Link
            href="/girls/ngl"
            className="font-mono text-[10px] font-bold uppercase text-girls-plum underline hover:opacity-80"
          >
            Buka Halaman NGL →
          </Link>
        </div>

        <h2 className="font-display text-xl font-bold text-girls-plum">
          Ada yang mau disampaikan?
        </h2>

        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2">
          {/* Honeypot anti-bot */}
          <div className="hidden" aria-hidden="true">
            <label htmlFor={honeypotId}>Website</label>
            <input
              id={honeypotId}
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={honeypot}
              onChange={(e) => setHoneypot(e.target.value)}
            />
          </div>

          <label htmlFor={inputId} className="sr-only">
            Ketik pesan anonim
          </label>
          <input
            id={inputId}
            type="text"
            maxLength={280}
            value={message}
            onChange={(e) => {
              setMessage(e.target.value);
              if (sent) setSent(false);
              if (errorMsg) setErrorMsg("");
            }}
            placeholder="Ketik pesan anonim kamu di sini..."
            className="flex-1 min-h-[44px] px-3 rounded-lg bg-surface-card border-[1.5px] border-girls-plum text-sm text-girls-plum placeholder:text-girls-muted focus:outline-none"
          />
          <button
            type="submit"
            disabled={loading}
            className="min-h-[44px] px-4 rounded-lg bg-girls-raspberry text-white border-[1.5px] border-girls-plum font-mono text-xs font-bold uppercase inline-flex items-center justify-center gap-1.5 disabled:opacity-60 cursor-pointer"
          >
            <span>{loading ? "Mengirim..." : "Kirim"}</span>
            <Send size={14} />
          </button>
        </form>

        {errorMsg ? (
          <p className="font-mono text-[11px] text-status-error flex items-center gap-1.5 font-bold">
            <AlertCircle size={13} className="shrink-0" />
            <span>{errorMsg}</span>
          </p>
        ) : sent ? (
          <p className="font-mono text-[11px] text-girls-plum font-bold flex items-center gap-1.5">
            <Check size={13} className="shrink-0" />
            <span>Terkirim secara anonim! Pesan masuk ke kotak masuk admin.</span>
          </p>
        ) : (
          <p className="font-mono text-[11px] text-girls-plum/85">
            100% anonim (maks. 280 karakter) — masuk ke kotak admin. Admin bisa memilih pesan untuk tampil di beranda tanpa nama.
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="bg-surface-card border-[1.5px] border-boys-navy rounded-xl p-5 shadow-[3px_3px_0px_#0B1B3F] flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <span className="font-display text-lg font-bold text-boys-navy">
          Kirim Pesan Anonim
        </span>
        <div className="flex items-center gap-2">
          <span className="font-mono text-[10px] font-bold bg-boys-lime text-boys-navy px-2 py-0.5 rounded-[4px] border border-boys-navy">
            NGL LIVE
          </span>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-2.5">
        {/* Honeypot anti-bot */}
        <div className="hidden" aria-hidden="true">
          <label htmlFor={honeypotId}>Website</label>
          <input
            id={honeypotId}
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={honeypot}
            onChange={(e) => setHoneypot(e.target.value)}
          />
        </div>

        <label htmlFor={inputId} className="sr-only">
          Ketik pesan anonim
        </label>
        <input
          id={inputId}
          type="text"
          maxLength={280}
          value={message}
          onChange={(e) => {
            setMessage(e.target.value);
            if (sent) setSent(false);
            if (errorMsg) setErrorMsg("");
          }}
          placeholder="Tulis pesan tanpa nama..."
          className="w-full min-h-[44px] px-3 rounded-lg bg-boys-bg border-[1.5px] border-boys-navy text-sm text-boys-navy placeholder:text-boys-muted focus:outline-none"
        />
        <button
          type="submit"
          disabled={loading}
          className="min-h-[44px] px-4 rounded-lg bg-boys-blue text-white border-[1.5px] border-boys-navy font-mono text-xs font-bold uppercase inline-flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
        >
          <span>{loading ? "Mengirim..." : "Kirim ke Kotak Masuk NGL"}</span>
          <Send size={14} />
        </button>
      </form>

      {errorMsg ? (
        <p className="font-mono text-[11px] text-status-error flex items-center gap-1.5 font-bold">
          <AlertCircle size={13} className="shrink-0" />
          <span>{errorMsg}</span>
        </p>
      ) : sent ? (
        <p className="font-mono text-[11px] text-boys-blue font-bold flex items-center gap-1.5">
          <Check size={13} className="shrink-0" />
          <span>Terkirim secara anonim! Pesan masuk ke kotak masuk admin.</span>
        </p>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-boys-muted">
          <span>
            100% anonim (maks. 280 karakter). Admin bisa memilih pesan untuk
            tampil di beranda tanpa nama.
          </span>
          <Link href="/boys/ngl" className="text-boys-blue font-bold underline">
            Buka NGL →
          </Link>
        </div>
      )}
    </div>
  );
}
