
"use client";

import { useState } from "react";
import {
  Info,
  Edit3,
  Send,
  AlertCircle,
  Check,
  RotateCcw,
  ShieldCheck,
} from "lucide-react";
import Container from "../ui/Container";
import SpaceSubNav from "../ui/SpaceSubNav";

export default function SpaceNglClient({
  space = "girls",
  subNavItems,
  subtitle = "Tulis pesan anonim buat anak-anak ruang ini.",
}) {
  const isGirls = space === "girls";
  const borderClass = isGirls ? "border-girls-plum" : "border-boys-navy";

  const [message, setMessage] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [sentSuccess, setSentSuccess] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    if (loading) return;

    setErrorMsg("");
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
        setErrorMsg(data.error || "Gagal mengirim pesan.");
        setLoading(false);
        return;
      }

      setSentSuccess(true);
      setMessage("");
    } catch {
      setErrorMsg("Gagal terhubung ke server. Coba lagi nanti.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Container className="py-6 md:py-10 flex flex-col gap-6 max-w-[740px]">
      <SpaceSubNav space={space} items={subNavItems} />

      <div
        className={`w-full bg-surface-card rounded-lg p-3.5 border-[1.5px] ${borderClass} flex items-start gap-2.5`}
      >
        <Info size={19} className="shrink-0 mt-0.5" />
        <p className="text-sm leading-snug">
          Pesan yang dikirim tersimpan secara anonim dan{" "}
          <strong>pertama-tama hanya dibaca oleh admin</strong>. Admin bisa
          memilih pesan tertentu untuk ditampilkan di beranda{" "}
          <strong>tanpa nama pengirim</strong>. Pesan lain tetap privat.
        </p>
      </div>

      <header className="space-y-1.5">
        <div className="inline-flex items-center gap-2">
          <span
            className={`font-mono text-[11px] px-2 py-0.5 border-[1.5px] ${borderClass} font-bold uppercase ${
              isGirls
                ? "rounded-full bg-girls-pink text-girls-plum"
                : "rounded-[4px] bg-boys-lime text-boys-navy"
            }`}
          >
            {isGirls ? "Kotak Suara" : "// NGL BOARD"}
          </span>
          <span className="font-mono text-[11px] opacity-75 uppercase">
            [ ANONIM · TI 1A ]
          </span>
        </div>

        <h1 className="font-display text-3xl md:text-4xl font-bold tracking-tight">
          Kirim pesan{" "}
          <span
            className={`px-1.5 py-0.5 rounded border ${borderClass} inline-block -rotate-1 ${
              isGirls
                ? "bg-girls-marker text-girls-plum"
                : "bg-marker-highlight text-boys-navy"
            }`}
          >
            anonim
          </span>
        </h1>

        <p className="text-base opacity-80">{subtitle}</p>
      </header>

      {sentSuccess ? (
        <div
          className={`w-full bg-surface-card rounded-lg p-6 border-[1.5px] ${borderClass} flex flex-col items-center text-center gap-4`}
        >
          <div
            className={`w-12 h-12 rounded-full border-[1.5px] ${borderClass} flex items-center justify-center ${
              isGirls
                ? "bg-girls-pink text-girls-plum"
                : "bg-boys-blue text-white"
            }`}
          >
            <Check size={24} strokeWidth={2.5} />
          </div>
          <div className="space-y-1">
            <h2 className="font-display text-xl font-bold">
              Pesan berhasil dikirim
            </h2>
            <p className="text-sm opacity-80 max-w-md">
              Pesanmu sudah masuk ke kotak admin tanpa nama pengirim. Tidak
              tampil langsung; admin yang memilih pesan untuk ditampilkan.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setSentSuccess(false)}
            className={`w-full min-h-[46px] rounded-lg border-[1.5px] ${borderClass} font-bold inline-flex items-center justify-center gap-2 ${
              isGirls
                ? "bg-girls-raspberry text-white"
                : "bg-boys-blue text-white"
            }`}
          >
            <RotateCcw size={16} />
            <span>Kirim pesan lagi</span>
          </button>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className={`w-full bg-surface-card rounded-lg p-5 border-[1.5px] ${borderClass} shadow-[3px_3px_0px_#14171F] flex flex-col gap-4`}
        >
          <div className="sr-only" aria-hidden="true">
            <label htmlFor="ngl-website">Website</label>
            <input
              id="ngl-website"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={honeypot}
              onChange={(e) => setHoneypot(e.target.value)}
            />
          </div>

          <div className="flex items-center justify-between">
            <label
              htmlFor="space-ngl-input"
              className="font-mono text-xs uppercase font-bold inline-flex items-center gap-1.5"
            >
              <Edit3 size={15} />
              <span>Pesanmu</span>
            </label>
            <span className="font-mono text-[11px] opacity-70 uppercase">
              Maks 280 karakter
            </span>
          </div>

          <div className="relative w-full">
            <textarea
              id="space-ngl-input"
              rows={4}
              maxLength={280}
              disabled={loading}
              value={message}
              onChange={(e) => {
                setMessage(e.target.value);
                if (errorMsg) setErrorMsg("");
              }}
              aria-invalid={Boolean(errorMsg)}
              placeholder="Tulis pesanmu di sini..."
              className={`w-full p-3 pb-8 rounded-lg bg-surface-card text-base border-[1.5px] ${
                errorMsg ? "border-status-error" : borderClass
              } focus:outline-none resize-none disabled:opacity-60`}
            />
            <div className="absolute bottom-2.5 right-3 font-mono text-[11px] opacity-70">
              {message.length} / 280
            </div>
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="flex items-center gap-2 text-status-error font-semibold text-sm"
            >
              <AlertCircle size={17} className="shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className={`w-full min-h-[48px] px-4 py-2 rounded-lg text-base font-bold flex items-center justify-center gap-2 border-[1.5px] ${borderClass} disabled:opacity-60 ${
              isGirls
                ? "bg-girls-pink text-girls-plum shadow-[3px_3px_0px_#C2185B]"
                : "bg-boys-blue text-white shadow-[3px_3px_0px_#0B1B3F]"
            }`}
          >
            <Send size={17} />
            <span>{loading ? "Mengirim..." : "Kirim Pesan Anonim"}</span>
          </button>
        </form>
      )}

      <div
        className={`w-full bg-surface-card rounded-lg p-4 border-[1.5px] ${borderClass} flex items-start gap-2.5`}
      >
        <ShieldCheck size={19} className="shrink-0 mt-0.5" />
        <p className="text-sm opacity-80 leading-relaxed">
          Jangan mengirim kata-kata kasar, fitnah, atau hal yang menyakiti
          teman sekelas.
        </p>
      </div>
    </Container>
  );
}
