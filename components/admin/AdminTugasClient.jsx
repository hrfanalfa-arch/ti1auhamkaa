"use client";

import { useState } from "react";
import { Trash2, Download, FileText, AlertCircle, CheckCircle2 } from "lucide-react";
import { createClient } from "../../lib/supabase/client";
import {
  TASK_BUCKET,
  getTaskFileUrl,
  formatFileSize,
} from "../../lib/supabase/tasks";

export default function AdminTugasClient({ initialSubmissions = [] }) {
  const [items, setItems] = useState(initialSubmissions);
  const [deleting, setDeleting] = useState(null);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState(null);

  async function handleConfirmDelete() {
    if (!deleting || busy) return;
    setBusy(true);
    setStatus(null);
    try {
      const supabase = createClient();

      const { error: fileErr } = await supabase.storage
        .from(TASK_BUCKET)
        .remove([deleting.file_path]);
      if (fileErr) throw new Error(fileErr.message);

      const { error } = await supabase
        .from("task_submissions")
        .delete()
        .eq("id", deleting.id);
      if (error) throw new Error(error.message);

      setItems((prev) => prev.filter((i) => i.id !== deleting.id));
      setDeleting(null);
      setStatus({ type: "success", text: "Tugas dan file berhasil dihapus." });
    } catch (err) {
      setStatus({ type: "error", text: `Gagal menghapus: ${err.message}` });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <header className="bg-surface-card border-[1.5px] border-ink rounded-xl p-5 shadow-[3px_3px_0px_#14171F]">
        <h1 className="font-display text-2xl md:text-3xl font-bold text-ink">
          Kelola Tugas
        </h1>
        <p className="text-sm text-ink-muted mt-1">
          Semua file yang dikumpulkan lewat halaman /tugas ({items.length} file).
          Hapus entri akan ikut menghapus filenya dari penyimpanan.
        </p>
      </header>

      {status && (
        <div
          role="status"
          className={`p-3.5 rounded-lg border-[1.5px] flex items-start gap-2.5 text-sm font-medium ${
            status.type === "error"
              ? "border-status-error bg-red-50 text-status-error"
              : "border-ink bg-surface-card text-ink"
          }`}
        >
          {status.type === "error" ? (
            <AlertCircle size={18} className="shrink-0 mt-0.5" />
          ) : (
            <CheckCircle2 size={18} className="shrink-0 mt-0.5" />
          )}
          <span>{status.text}</span>
        </div>
      )}

      {items.length === 0 ? (
        <div className="bg-surface-card border-[1.5px] border-dashed border-ink rounded-xl p-8 text-center flex flex-col items-center gap-2">
          <FileText size={24} className="text-ink-muted" />
          <p className="font-display text-lg font-bold text-ink">
            Belum ada tugas terkumpul
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {items.map((s) => {
            const url = getTaskFileUrl(s.file_path);
            return (
              <article
                key={s.id}
                className="bg-surface-card border-[1.5px] border-ink rounded-xl p-4 flex items-start justify-between gap-4"
              >
                <div className="min-w-0 flex-1">
                  <p className="font-bold text-ink break-words">{s.task_title}</p>
                  <p className="text-sm text-ink-muted break-words">
                    {s.student_name} · {new Date(s.created_at).toLocaleString("id-ID")}
                  </p>
                  <p className="font-mono text-[11px] text-ink-muted break-all">
                    {s.file_name} · {formatFileSize(s.file_size)}
                  </p>
                  {s.note && (
                    <p className="text-sm text-ink mt-1 whitespace-pre-wrap break-words">
                      {s.note}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {url && (
                    <a
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Unduh ${s.file_name}`}
                      className="min-h-[38px] px-3 rounded-lg border-[1.5px] border-ink bg-marker-highlight text-ink font-mono text-xs font-bold uppercase inline-flex items-center gap-1"
                    >
                      <Download size={14} />
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => setDeleting(s)}
                    aria-label="Hapus tugas"
                    className="min-h-[38px] px-3 rounded-lg border-[1.5px] border-ink bg-surface-card text-status-error font-mono text-xs font-bold uppercase inline-flex items-center gap-1 hover:bg-red-50"
                  >
                    <Trash2 size={14} />
                    <span>Hapus</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {deleting && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => !busy && setDeleting(null)}
          className="fixed inset-0 z-50 bg-ink/70 backdrop-blur-[2px] flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm bg-surface-card border-[1.5px] border-ink rounded-xl p-5 shadow-[4px_4px_0px_#B3261E] flex flex-col gap-4"
          >
            <h3 className="font-display text-xl font-bold text-ink">Hapus tugas?</h3>
            <p className="text-sm text-ink-muted break-words">
              &quot;{deleting.task_title}&quot; dari {deleting.student_name} beserta
              filenya akan dihapus permanen.
            </p>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                disabled={busy}
                onClick={() => setDeleting(null)}
                className="min-h-[40px] px-4 rounded-lg border-[1.5px] border-ink bg-paper-bg font-mono text-xs font-bold uppercase"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={handleConfirmDelete}
                className="min-h-[40px] px-4 rounded-lg border-[1.5px] border-ink bg-status-error text-white font-mono text-xs font-bold uppercase disabled:opacity-60"
              >
                {busy ? "Menghapus..." : "Ya, Hapus"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

