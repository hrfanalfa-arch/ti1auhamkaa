
"use client";

import { useState } from "react";
import {
  Trash2,
  Download,
  FileText,
  AlertCircle,
  CheckCircle2,
  Folder,
  FolderPlus,
} from "lucide-react";
import { createClient } from "../../lib/supabase/client";
import {
  TASK_BUCKET,
  getTaskFileUrl,
  formatFileSize,
} from "../../lib/supabase/tasks";

export default function AdminTugasClient({
  initialSubmissions = [],
  initialFolders = [],
}) {
  const [items, setItems] = useState(initialSubmissions);
  const [folders, setFolders] = useState(initialFolders);
  const [newFolder, setNewFolder] = useState("");
  const [deletingFolder, setDeletingFolder] = useState(null);
  const [selected, setSelected] = useState(() => new Set());
  const [bulkFolder, setBulkFolder] = useState("");
  const [deleting, setDeleting] = useState(null);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState(null);

  // MENGHAPUS TUGAS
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
      setSelected((prev) => {
        const next = new Set(prev);
        next.delete(deleting.id);
        return next;
      });
      setDeleting(null);
      setStatus({ type: "success", text: "Tugas dan file berhasil dihapus." });
    } catch (err) {
      setStatus({ type: "error", text: `Gagal menghapus: ${err.message}` });
    } finally {
      setBusy(false);
    }
  }

  // MEMBUAT FOLDER BARU
  async function handleAddFolder(e) {
    e.preventDefault();
    const name = newFolder.trim();
    if (!name || busy) return;
    setBusy(true);
    setStatus(null);
    try {
      const supabase = createClient();
      const { data, error } = await supabase
        .from("task_folders")
        .insert({ name })
        .select()
        .single();
      if (error) {
        throw new Error(
          error.code === "23505" ? "Nama folder itu sudah ada." : error.message
        );
      }
      setFolders((prev) =>
        [...prev, data].sort((a, b) => a.name.localeCompare(b.name))
      );
      setNewFolder("");
      setStatus({ type: "success", text: `Folder "${data.name}" dibuat.` });
    } catch (err) {
      setStatus({ type: "error", text: `Gagal membuat folder: ${err.message}` });
    } finally {
      setBusy(false);
    }
  }

  // MENGHAPUS FOLDER
  async function handleDeleteFolder() {
    if (!deletingFolder || busy) return;
    setBusy(true);
    setStatus(null);
    try {
      const supabase = createClient();
      const { error } = await supabase
        .from("task_folders")
        .delete()
        .eq("id", deletingFolder.id);
      if (error) throw new Error(error.message);

      setFolders((prev) => prev.filter((f) => f.id !== deletingFolder.id));
      setItems((prev) =>
        prev.map((i) =>
          i.folder_id === deletingFolder.id ? { ...i, folder_id: null } : i
        )
      );
      setDeletingFolder(null);
      setStatus({
        type: "success",
        text: "Folder dihapus. Tugas di dalamnya menjadi Tanpa folder.",
      });
    } catch (err) {
      setStatus({ type: "error", text: `Gagal menghapus folder: ${err.message}` });
    } finally {
      setBusy(false);
    }
  }

  // MEMILIH TUGAS
  function toggleSelected(id) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  // MEMILIH SEMUA TUGAS
  function toggleSelectAll() {
    setSelected((prev) =>
      prev.size === items.length ? new Set() : new Set(items.map((i) => i.id))
    );
  }

  // MEMINDAHKAN BEBERAPA TUGAS SEKALIGUS
  async function handleBulkMove() {
    if (busy || selected.size === 0) return;
    setBusy(true);
    setStatus(null);
    try {
      const supabase = createClient();
      const ids = Array.from(selected);
      const { error } = await supabase
        .from("task_submissions")
        .update({ folder_id: bulkFolder || null })
        .in("id", ids);
      if (error) throw new Error(error.message);

      setItems((prev) =>
        prev.map((i) =>
          selected.has(i.id) ? { ...i, folder_id: bulkFolder || null } : i
        )
      );
      setStatus({
        type: "success",
        text: `${ids.length} tugas dipindahkan.`,
      });
      setSelected(new Set());
    } catch (err) {
      setStatus({ type: "error", text: `Gagal memindahkan: ${err.message}` });
    } finally {
      setBusy(false);
    }
  }

  // MEMINDAHKAN SATU TUGAS
  async function handleMove(item, folderId) {
    if (busy) return;
    setBusy(true);
    setStatus(null);
    try {
      const supabase = createClient();
      const { error } = await supabase
        .from("task_submissions")
        .update({ folder_id: folderId || null })
        .eq("id", item.id);
      if (error) throw new Error(error.message);
      setItems((prev) =>
        prev.map((i) =>
          i.id === item.id ? { ...i, folder_id: folderId || null } : i
        )
      );
    } catch (err) {
      setStatus({ type: "error", text: `Gagal memindahkan: ${err.message}` });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      {/* HEADER */}
      <header className="bg-surface-card border-[1.5px] border-ink rounded-xl p-5 shadow-[3px_3px_0px_#14171F]">
        <h1 className="font-display text-2xl md:text-3xl font-bold text-ink">
          Kelola Tugas
        </h1>
        <p className="text-sm text-ink-muted mt-1">
          Semua file yang dikumpulkan lewat halaman /tugas ({items.length} file).
          Hapus entri akan ikut menghapus filenya dari penyimpanan.
        </p>
      </header>

      {/* MANAJEMEN FOLDER */}
      <section className="bg-surface-card border-[1.5px] border-ink rounded-xl p-5 flex flex-col gap-3">
        <h2 className="font-display text-lg font-bold text-ink">Folder</h2>
        <form onSubmit={handleAddFolder} className="flex gap-2">
          <input
            type="text"
            value={newFolder}
            maxLength={60}
            onChange={(e) => setNewFolder(e.target.value)}
            placeholder="Nama folder, mis. Algoritma"
            aria-label="Nama folder baru"
            className="flex-1 min-w-0 min-h-[42px] px-3 rounded-lg border-[1.5px] border-ink bg-surface-card text-ink text-base"
          />
          <button
            type="submit"
            disabled={busy || !newFolder.trim()}
            className="shrink-0 min-h-[42px] px-3 rounded-lg border-[1.5px] border-ink bg-ink text-surface-card font-mono text-xs font-bold uppercase inline-flex items-center gap-1.5 disabled:opacity-60"
          >
            <FolderPlus size={15} />
            <span>Buat</span>
          </button>
        </form>
        {folders.length === 0 ? (
          <p className="text-sm text-ink-muted">Belum ada folder.</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {folders.map((f) => (
              <span
                key={f.id}
                className="inline-flex items-center gap-1.5 min-h-[36px] pl-3 pr-1 rounded-lg border-[1.5px] border-ink bg-paper-bg font-mono text-xs font-bold uppercase"
              >
                <Folder size={13} />
                <span className="break-all">{f.name}</span>
                <button
                  type="button"
                  onClick={() => setDeletingFolder(f)}
                  aria-label={`Hapus folder ${f.name}`}
                  className="min-h-[30px] min-w-[30px] flex items-center justify-center rounded text-status-error hover:bg-red-50"
                >
                  <Trash2 size={13} />
                </button>
              </span>
            ))}
          </div>
        )}
      </section>

      {/* NOTIFIKASI */}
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

      {/* DAFTAR TUGAS */}
      {items.length === 0 ? (
        <div className="bg-surface-card border-[1.5px] border-dashed border-ink rounded-xl p-8 text-center flex flex-col items-center gap-2">
          <FileText size={24} className="text-ink-muted" />
          <p className="font-display text-lg font-bold text-ink">
            Belum ada tugas terkumpul
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {/* PILIH DAN PINDAHKAN MASSAL */}
          <div className="bg-surface-card border-[1.5px] border-ink rounded-xl p-3 flex flex-col sm:flex-row sm:items-center gap-2">
            <label className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase min-h-[38px]">
              <input
                type="checkbox"
                checked={selected.size === items.length && items.length > 0}
                onChange={toggleSelectAll}
                className="w-5 h-5"
              />
              <span>Pilih semua ({selected.size} dipilih)</span>
            </label>
            <div className="flex gap-2 sm:ml-auto">
              <select
                value={bulkFolder}
                onChange={(e) => setBulkFolder(e.target.value)}
                aria-label="Folder tujuan"
                className="flex-1 min-w-0 min-h-[38px] px-2 rounded-lg border-[1.5px] border-ink bg-paper-bg font-mono text-[11px] font-bold uppercase"
              >
                <option value="">Tanpa folder</option>
                {folders.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.name}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={handleBulkMove}
                disabled={busy || selected.size === 0}
                className="shrink-0 min-h-[38px] px-3 rounded-lg border-[1.5px] border-ink bg-ink text-surface-card font-mono text-xs font-bold uppercase disabled:opacity-50"
              >
                Pindahkan
              </button>
            </div>
          </div>

          {/* DAFTAR ITEM */}
          {items.map((s) => {
            const url = getTaskFileUrl(s.file_path);
            return (
              <article
                key={s.id}
                className="bg-surface-card border-[1.5px] border-ink rounded-xl p-4 flex items-start justify-between gap-4"
              >
                <input
                  type="checkbox"
                  checked={selected.has(s.id)}
                  onChange={() => toggleSelected(s.id)}
                  aria-label={`Pilih ${s.task_title}`}
                  className="w-5 h-5 mt-1 shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <p className="font-bold text-ink break-words">{s.task_title}</p>
                  <select
                    value={s.folder_id || ""}
                    onChange={(e) => handleMove(s, e.target.value)}
                    disabled={busy}
                    aria-label="Pindahkan ke folder"
                    className="my-1 min-h-[34px] max-w-full px-2 rounded-lg border-[1.5px] border-ink bg-paper-bg font-mono text-[11px] font-bold uppercase"
                  >
                    <option value="">Tanpa folder</option>
                    {folders.map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.name}
                      </option>
                    ))}
                  </select>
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

      {/* KONFIRMASI HAPUS FOLDER */}
      {deletingFolder && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => !busy && setDeletingFolder(null)}
          className="fixed inset-0 z-50 bg-ink/70 backdrop-blur-[2px] flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm bg-surface-card border-[1.5px] border-ink rounded-xl p-5 shadow-[4px_4px_0px_#B3261E] flex flex-col gap-4"
          >
            <h3 className="font-display text-xl font-bold text-ink">Hapus folder?</h3>
            <p className="text-sm text-ink-muted break-words">
              Folder &quot;{deletingFolder.name}&quot; akan dihapus. File di
              dalamnya tidak dihapus, hanya menjadi Tanpa folder.
            </p>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                disabled={busy}
                onClick={() => setDeletingFolder(null)}
                className="min-h-[40px] px-4 rounded-lg border-[1.5px] border-ink bg-paper-bg font-mono text-xs font-bold uppercase"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={handleDeleteFolder}
                className="min-h-[40px] px-4 rounded-lg border-[1.5px] border-ink bg-status-error text-white font-mono text-xs font-bold uppercase disabled:opacity-60"
              >
                {busy ? "Menghapus..." : "Ya, Hapus"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* KONFIRMASI HAPUS TUGAS */}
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
