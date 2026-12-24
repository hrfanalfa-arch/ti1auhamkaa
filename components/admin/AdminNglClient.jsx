
"use client";

import { useState, useMemo } from "react";
import {
  Trash2,
  MessageSquare,
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
} from "lucide-react";
import { createClient } from "../../lib/supabase/client";

export default function AdminNglClient({ initialMessages = [] }) {
  const [messages, setMessages] = useState(initialMessages);
  const [filterSpace, setFilterSpace] = useState("all");
  const [deletingMsg, setDeletingMsg] = useState(null);
  const [deletingBusy, setDeletingBusy] = useState(false);
  const [statusMsg, setStatusMsg] = useState(null);
  const [togglingId, setTogglingId] = useState(null);

  const visibleMessages = useMemo(() => {
    if (filterSpace === "all") return messages;
    return messages.filter((m) => m.space === filterSpace);
  }, [messages, filterSpace]);

  async function handleToggleHome(m) {
    if (togglingId) return;
    setTogglingId(m.id);
    setStatusMsg(null);
    const next = !m.show_on_home;
    try {
      const supabase = createClient();
      const { error } = await supabase
        .from("ngl_messages")
        .update({ show_on_home: next })
        .eq("id", m.id);
      if (error) throw new Error(error.message);

      setMessages((prev) =>
        prev.map((x) => (x.id === m.id ? { ...x, show_on_home: next } : x))
      );
      setStatusMsg({
        type: "success",
        text: next
          ? "Pesan sekarang tampil di beranda (tanpa nama pengirim)."
          : "Pesan dilepas dari beranda.",
      });
    } catch (err) {
      setStatusMsg({
        type: "error",
        text: `Gagal mengubah tampilan beranda: ${err.message}`,
      });
    } finally {
      setTogglingId(null);
    }
  }

  async function handleConfirmDelete() {
    if (!deletingMsg || deletingBusy) return;
    setDeletingBusy(true);
    setStatusMsg(null);

    try {
      const supabase = createClient();
      const { error } = await supabase
        .from("ngl_messages")
        .delete()
        .eq("id", deletingMsg.id);
      if (error) throw new Error(error.message);

      setMessages((prev) => prev.filter((m) => m.id !== deletingMsg.id));
      setDeletingMsg(null);
      setStatusMsg({
        type: "success",
        text: "Pesan NGL berhasil dihapus.",
      });
    } catch (err) {
      setStatusMsg({
        type: "error",
        text: `Gagal menghapus pesan: ${err.message}`,
      });
    } finally {
      setDeletingBusy(false);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <header className="bg-surface-card border-[1.5px] border-ink rounded-xl p-5 shadow-[3px_3px_0px_#14171F]">
        <h1 className="font-display text-2xl md:text-3xl font-bold text-ink">
          Kotak Masuk NGL (Khusus Admin)
        </h1>
        <p className="text-sm text-ink-muted mt-1">
          Pesan anonim yang masuk dari Girls&apos; Space &amp; Boys&apos; Space.
          Hanya admin yang bisa melihat daftar ini. Pesan yang Anda tandai
          &quot;Tampilkan di beranda&quot; akan tampil publik tanpa nama
          pengirim ({messages.filter((m) => m.show_on_home).length} tampil).
        </p>
      </header>

      {statusMsg && (
        <div
          role="status"
          className={`p-3.5 rounded-lg border-[1.5px] flex items-start gap-2.5 text-sm font-medium ${
            statusMsg.type === "error"
              ? "border-status-error bg-red-50 text-status-error"
              : "border-ink bg-surface-card text-ink"
          }`}
        >
          {statusMsg.type === "error" ? (
            <AlertCircle size={18} className="shrink-0 mt-0.5" />
          ) : (
            <CheckCircle2 size={18} className="shrink-0 mt-0.5" />
          )}
          <span>{statusMsg.text}</span>
        </div>
      )}

      <div className="flex items-center gap-2">
        {[
          { id: "all", label: `Semua (${messages.length})` },
          {
            id: "girls",
            label: `Girls (${messages.filter((m) => m.space === "girls").length})`,
          },
          {
            id: "boys",
            label: `Boys (${messages.filter((m) => m.space === "boys").length})`,
          },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilterSpace(tab.id)}
            className={`min-h-[38px] px-3.5 rounded-lg border-[1.5px] border-ink font-mono text-xs font-bold uppercase ${
              filterSpace === tab.id
                ? "bg-ink text-surface-card"
                : "bg-surface-card text-ink hover:bg-paper-bg"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {visibleMessages.length === 0 ? (
        <div className="bg-surface-card border-[1.5px] border-dashed border-ink rounded-xl p-8 text-center flex flex-col items-center gap-2">
          <MessageSquare size={24} className="text-ink-muted" />
          <p className="font-display text-lg font-bold text-ink">
            Belum ada pesan NGL masuk
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {visibleMessages.map((m) => (
            <article
              key={m.id}
              className="bg-surface-card border-[1.5px] border-ink rounded-xl p-4 flex items-start justify-between gap-4"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2 mb-1.5">
                  <span
                    className={`font-mono text-[10px] font-bold uppercase px-2 py-0.5 rounded border ${
                      m.space === "girls"
                        ? "bg-girls-pink text-girls-plum border-girls-plum"
                        : "bg-boys-blue text-white border-boys-navy"
                    }`}
                  >
                    {m.space}
                  </span>
                  <span className="font-mono text-[11px] text-ink-muted">
                    {new Date(m.created_at).toLocaleString("id-ID")}
                  </span>
                  {m.show_on_home && (
                    <span className="font-mono text-[10px] font-bold uppercase px-2 py-0.5 rounded border border-ink bg-marker-highlight text-ink">
                      Tampil di beranda
                    </span>
                  )}
                </div>
                <p className="text-sm md:text-base text-ink whitespace-pre-wrap break-words">
                  {m.message}
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => handleToggleHome(m)}
                  disabled={togglingId === m.id}
                  aria-label={
                    m.show_on_home
                      ? "Lepas dari beranda"
                      : "Tampilkan di beranda"
                  }
                  className={`min-h-[38px] px-3 rounded-lg border-[1.5px] border-ink font-mono text-xs font-bold uppercase inline-flex items-center gap-1 disabled:opacity-60 ${
                    m.show_on_home
                      ? "bg-paper-bg text-ink hover:bg-surface-container"
                      : "bg-marker-highlight text-ink hover:opacity-90"
                  }`}
                >
                  {m.show_on_home ? <EyeOff size={14} /> : <Eye size={14} />}
                  <span>{m.show_on_home ? "Lepas" : "Tampilkan"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDeletingMsg(m)}
                  aria-label="Hapus pesan"
                  className="min-h-[38px] px-3 rounded-lg border-[1.5px] border-ink bg-surface-card text-status-error font-mono text-xs font-bold uppercase inline-flex items-center gap-1 hover:bg-red-50"
                >
                  <Trash2 size={14} />
                  <span>Hapus</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {deletingMsg && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => !deletingBusy && setDeletingMsg(null)}
          className="fixed inset-0 z-50 bg-ink/70 backdrop-blur-[2px] flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm bg-surface-card border-[1.5px] border-ink rounded-xl p-5 shadow-[4px_4px_0px_#B3261E] flex flex-col gap-4"
          >
            <h3 className="font-display text-xl font-bold text-ink">
              Hapus Pesan NGL?
            </h3>
            <p className="text-sm text-ink-muted">
              Pesan ini akan dihapus permanen dari kotak masuk admin.
            </p>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                disabled={deletingBusy}
                onClick={() => setDeletingMsg(null)}
                className="min-h-[40px] px-4 rounded-lg border-[1.5px] border-ink bg-paper-bg font-mono text-xs font-bold uppercase"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={deletingBusy}
                onClick={handleConfirmDelete}
                className="min-h-[40px] px-4 rounded-lg border-[1.5px] border-ink bg-status-error text-white font-mono text-xs font-bold uppercase disabled:opacity-60"
              >
                {deletingBusy ? "Menghapus..." : "Ya, Hapus"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
