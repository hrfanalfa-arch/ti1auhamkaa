"use client";

import { useState, useRef, useMemo } from "react";
import { useRouter } from "next/navigation";
import {
  UploadCloud,
  FileText,
  Download,
  AlertCircle,
  CheckCircle2,
  Info,
  Search,
} from "lucide-react";
import Container from "../ui/Container";
import { createClient } from "../../lib/supabase/client";
import {
  TASK_BUCKET,
  TASK_ACCEPT,
  TASK_FORMAT_LABEL,
  validateTaskFile,
  resolveTaskMime,
  generateTaskPath,
  getTaskFileUrl,
  formatFileSize,
} from "../../lib/supabase/tasks";

export default function TugasClient({ initialSubmissions = [], loadError = "" }) {
  const router = useRouter();
  const fileInputRef = useRef(null);

  const [taskTitle, setTaskTitle] = useState("");
  const [studentName, setStudentName] = useState("");
  const [note, setNote] = useState("");
  const [file, setFile] = useState(null);
  const [honeypot, setHoneypot] = useState("");
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState(null);
  const [query, setQuery] = useState("");

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return initialSubmissions;
    return initialSubmissions.filter(
      (s) =>
        s.task_title.toLowerCase().includes(q) ||
        s.student_name.toLowerCase().includes(q)
    );
  }, [initialSubmissions, query]);

  async function handleSubmit(e) {
    e.preventDefault();
    if (busy) return;
    setStatus(null);

    if (honeypot) return; // bot

    const title = taskTitle.trim();
    const name = studentName.trim();
    if (!title) return setStatus({ type: "error", text: "Isi nama tugas dulu." });
    if (!name) return setStatus({ type: "error", text: "Isi nama kamu dulu." });
    const fileError = validateTaskFile(file);
    if (fileError) return setStatus({ type: "error", text: fileError });

    setBusy(true);
    const supabase = createClient();
    const path = generateTaskPath(file);
    const mime = resolveTaskMime(file);

    try {
      const { error: uploadErr } = await supabase.storage
        .from(TASK_BUCKET)
        .upload(path, file, { contentType: mime, upsert: false });
      if (uploadErr) throw new Error(uploadErr.message);

      const { error: insertErr } = await supabase.from("task_submissions").insert({
        task_title: title,
        student_name: name,
        note: note.trim(),
        file_path: path,
        file_name: file.name.slice(0, 200),
        file_size: file.size,
        mime_type: mime,
      });
      if (insertErr) throw new Error(insertErr.message);

      setTaskTitle("");
      setNote("");
      setFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
      setStatus({ type: "success", text: "Tugas berhasil dikumpulkan." });
      router.refresh();
    } catch (err) {
      setStatus({
        type: "error",
        text: `Gagal mengumpulkan tugas: ${err.message}`,
      });
    } finally {
      setBusy(false);
    }
  }

  const inputClass =
    "w-full min-h-[44px] px-3 rounded-lg border-[1.5px] border-ink bg-surface-card text-ink text-base";

  return (
    <Container className="py-6 md:py-10 flex flex-col gap-7 max-w-[780px]">
      <header className="flex flex-col gap-2">
        <div className="flex items-center gap-2">
          <span className="font-mono text-[11px] px-2 py-0.5 rounded bg-ink text-surface-card font-bold">
            TUGAS
          </span>
          <span className="font-mono text-[11px] text-ink-muted">
            {`// KUMPULKAN & UNDUH`}
          </span>
        </div>
        <h1 className="font-display text-3xl md:text-4xl font-bold text-ink tracking-tight">
          Pengumpulan{" "}
          <mark className="bg-marker-highlight text-ink px-1.5 py-0.5 inline-block">
            Tugas
          </mark>
        </h1>
        <p className="text-base text-ink-muted leading-relaxed">
          Unggah file tugasmu di sini. Semua file tersimpan di database dan bisa
          dibuka dari perangkat apa pun.
        </p>
      </header>

      <div className="bg-surface-card border-[1.5px] border-ink rounded-lg p-3.5 flex items-start gap-2.5">
        <Info size={19} className="shrink-0 mt-0.5" />
        <p className="text-sm text-ink leading-relaxed">
          Daftar file ini <strong>terbuka untuk semua orang</strong>. Jangan
          cantumkan NIM, nomor telepon, atau alamat di nama maupun isi file.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-surface-card border-[1.5px] border-ink rounded-xl p-5 shadow-[3px_3px_0px_#14171F] flex flex-col gap-4"
      >
        <h2 className="font-display text-xl font-bold text-ink">Kumpulkan tugas</h2>

        <label className="flex flex-col gap-1.5">
          <span className="font-mono text-xs font-bold uppercase">Nama tugas</span>
          <input
            type="text"
            value={taskTitle}
            maxLength={120}
            onChange={(e) => setTaskTitle(e.target.value)}
            placeholder="Contoh: Tugas Algoritma Minggu 3"
            className={inputClass}
          />
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="font-mono text-xs font-bold uppercase">Nama kamu</span>
          <input
            type="text"
            value={studentName}
            maxLength={80}
            onChange={(e) => setStudentName(e.target.value)}
            placeholder="Nama lengkap atau panggilan"
            className={inputClass}
          />
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="font-mono text-xs font-bold uppercase">
            Catatan (opsional)
          </span>
          <textarea
            value={note}
            maxLength={300}
            rows={2}
            onChange={(e) => setNote(e.target.value)}
            className={`${inputClass} py-2`}
          />
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="font-mono text-xs font-bold uppercase">File (maks 10 MB)</span>
          <input
            ref={fileInputRef}
            type="file"
            accept={TASK_ACCEPT}
            onChange={(e) => setFile(e.target.files?.[0] || null)}
            className="w-full text-sm text-ink file:mr-3 file:min-h-[40px] file:px-3 file:rounded-lg file:border-[1.5px] file:border-ink file:bg-paper-bg file:font-mono file:text-xs file:font-bold file:uppercase"
          />
          <span className="text-xs text-ink-muted">{TASK_FORMAT_LABEL}</span>
        </label>

        {/* Honeypot anti-bot */}
        <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
          <input
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={honeypot}
            onChange={(e) => setHoneypot(e.target.value)}
          />
        </div>

        {status && (
          <div
            role="status"
            className={`p-3 rounded-lg border-[1.5px] flex items-start gap-2.5 text-sm font-medium ${
              status.type === "error"
                ? "border-status-error bg-red-50 text-status-error"
                : "border-ink bg-paper-bg text-ink"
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

        <button
          type="submit"
          disabled={busy}
          className="min-h-[46px] px-4 rounded-lg border-[1.5px] border-ink bg-ink text-surface-card font-mono text-xs font-bold uppercase inline-flex items-center justify-center gap-2 disabled:opacity-60"
        >
          <UploadCloud size={16} />
          <span>{busy ? "Mengunggah..." : "Kumpulkan"}</span>
        </button>
      </form>

      <section className="flex flex-col gap-3" aria-label="Daftar tugas terkumpul">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <h2 className="font-display text-xl font-bold text-ink">
            Tugas terkumpul ({initialSubmissions.length})
          </h2>
          <label className="relative sm:w-64">
            <Search
              size={15}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari tugas atau nama"
              aria-label="Cari tugas atau nama"
              className={`${inputClass} pl-9`}
            />
          </label>
        </div>

        {loadError && (
          <div className="p-3 rounded-lg border-[1.5px] border-status-error bg-red-50 text-status-error text-sm">
            Gagal memuat daftar: {loadError}
          </div>
        )}

        {visible.length === 0 && !loadError ? (
          <div className="bg-surface-card border-[1.5px] border-dashed border-ink rounded-xl p-6 text-center">
            <p className="font-display text-lg font-bold text-ink">
              {initialSubmissions.length === 0
                ? "Belum ada tugas terkumpul"
                : "Tidak ada hasil yang cocok"}
            </p>
          </div>
        ) : (
          visible.map((s) => {
            const url = getTaskFileUrl(s.file_path);
            return (
              <article
                key={s.id}
                className="bg-surface-card border-[1.5px] border-ink rounded-lg p-4 flex items-center justify-between gap-3"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <FileText size={22} className="shrink-0 mt-0.5" />
                  <div className="min-w-0">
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
                </div>
                {url && (
                  <a
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Unduh ${s.file_name}`}
                    className="shrink-0 min-h-[40px] px-3 rounded-lg border-[1.5px] border-ink bg-marker-highlight text-ink font-mono text-xs font-bold uppercase inline-flex items-center gap-1.5"
                  >
                    <Download size={14} />
                    <span className="hidden sm:inline">Unduh</span>
                  </a>
                )}
              </article>
            );
          })
        )}
      </section>
    </Container>
  );
}
