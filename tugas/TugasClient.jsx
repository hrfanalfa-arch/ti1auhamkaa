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
  Folder,
  Archive,
} from "lucide-react";
import Container from "../ui/Container";
import { createZip, safeZipName } from "../../lib/zip";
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

export default function TugasClient({
  initialSubmissions = [],
  folders = [],
  loadError = "",
}) {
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
  const [folderId, setFolderId] = useState("");
  const [activeFolder, setActiveFolder] = useState("all");
  const [zipBusy, setZipBusy] = useState(false);

  // DATA NAMA FOLDER
  const folderNames = useMemo(
    () => Object.fromEntries(folders.map((f) => [f.id, f.name])),
    [folders]
  );

  // FILTER DAFTAR TUGAS
  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();

    return initialSubmissions.filter((s) => {
      if (activeFolder === "none" && s.folder_id) return false;

      if (
        activeFolder !== "all" &&
        activeFolder !== "none" &&
        s.folder_id !== activeFolder
      ) {
        return false;
      }

      if (!q) return true;

      return (
        s.task_title.toLowerCase().includes(q) ||
        s.student_name.toLowerCase().includes(q)
      );
    });
  }, [initialSubmissions, query, activeFolder]);

  // JUMLAH TUGAS PER FOLDER
  const countFor = (id) =>
    initialSubmissions.filter((s) => s.folder_id === id).length;

  // JUMLAH TUGAS TANPA FOLDER
  const countNoFolder = initialSubmissions.filter(
    (s) => !s.folder_id
  ).length;

  // DOWNLOAD SEMUA TUGAS DALAM FORMAT ZIP
  async function handleDownloadZip() {
    if (zipBusy || visible.length === 0) return;

    const MAX_ZIP_BYTES = 100 * 1024 * 1024;

    const total = visible.reduce(
      (sum, s) => sum + (Number(s.file_size) || 0),
      0
    );

    if (total > MAX_ZIP_BYTES) {
      setStatus({
        type: "error",
        text: "Isi folder terlalu besar untuk dijadikan ZIP (maks 100 MB). Unduh file satu per satu.",
      });

      return;
    }

    setZipBusy(true);
    setStatus(null);

    try {
      const used = new Set();
      const files = [];

      for (const s of visible) {
        const url = getTaskFileUrl(s.file_path);

        if (!url) continue;

        const res = await fetch(url);

        if (!res.ok) {
          throw new Error(`Gagal mengambil ${s.file_name}`);
        }

        const data = new Uint8Array(
          await res.arrayBuffer()
        );

        let name = safeZipName(
          `${s.student_name} - ${s.file_name}`
        );

        let n = 2;

        while (used.has(name.toLowerCase())) {
          const dot = name.lastIndexOf(".");

          const base =
            dot > 0 ? name.slice(0, dot) : name;

          const ext =
            dot > 0 ? name.slice(dot) : "";

          name = `${base} (${n})${ext}`;

          n += 1;
        }

        used.add(name.toLowerCase());

        files.push({ name, data });
      }

      const blob = createZip(files);

      const link = document.createElement("a");

      const label =
        activeFolder === "all"
          ? "semua-tugas"
          : activeFolder === "none"
          ? "tanpa-folder"
          : folderNames[activeFolder] || "folder";

      link.href = URL.createObjectURL(blob);

      link.download = `${safeZipName(label)}.zip`;

      document.body.appendChild(link);

      link.click();

      link.remove();

      setTimeout(
        () => URL.revokeObjectURL(link.href),
        10000
      );

    } catch (err) {
      setStatus({
        type: "error",
        text: `Gagal membuat ZIP: ${err.message}`,
      });

    } finally {
      setZipBusy(false);
    }
  }

  // PROSES PENGUMPULAN TUGAS
  async function handleSubmit(e) {
    e.preventDefault();

    if (busy) return;

    setStatus(null);

    // ANTI BOT
    if (honeypot) return;

    const title = taskTitle.trim();
    const name = studentName.trim();

    // VALIDASI NAMA TUGAS
    if (!title) {
      return setStatus({
        type: "error",
        text: "Isi nama tugas dulu.",
      });
    }

    // VALIDASI NAMA
    if (!name) {
      return setStatus({
        type: "error",
        text: "Isi nama kamu dulu.",
      });
    }

    // VALIDASI FILE
    const fileError = validateTaskFile(file);

    if (fileError) {
      return setStatus({
        type: "error",
        text: fileError,
      });
    }

    setBusy(true);

    const supabase = createClient();

    const path = generateTaskPath(file);

    const mime = resolveTaskMime(file);

    try {
      // UPLOAD FILE KE SUPABASE STORAGE
      const { error: uploadErr } = await supabase.storage
        .from(TASK_BUCKET)
        .upload(path, file, {
          contentType: mime,
          upsert: false,
        });

      if (uploadErr) {
        throw new Error(uploadErr.message);
      }

      // SIMPAN DATA KE DATABASE
      const { error: insertErr } = await supabase
        .from("task_submissions")
        .insert({
          task_title: title,
          folder_id: folderId || null,
          student_name: name,
          note: note.trim(),
          file_path: path,
          file_name: file.name.slice(0, 200),
          file_size: file.size,
          mime_type: mime,
        });

      if (insertErr) {
        throw new Error(insertErr.message);
      }

      // RESET FORM
      setTaskTitle("");
      setNote("");
      setFile(null);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      setStatus({
        type: "success",
        text: "Tugas berhasil dikumpulkan.",
      });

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

  // CLASS CSS INPUT
  const inputClass =
    "w-full min-h-[44px] px-3 rounded-lg border-[1.5px] border-ink bg-surface-card text-ink text-base";

  return (
    <Container className="py-6 md:py-10 flex flex-col gap-7 max-w-[780px]">

      {/* HEADER */}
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

      {/* INFORMASI */}
      <div className="bg-surface-card border-[1.5px] border-ink rounded-lg p-3.5 flex items-start gap-2.5">

        <Info size={19} className="shrink-0 mt-0.5" />

        <p className="text-sm text-ink leading-relaxed">
          Daftar file ini <strong>terbuka untuk semua orang</strong>. Jangan
          cantumkan NIM, nomor telepon, atau alamat di nama maupun isi file.
        </p>

      </div>

      {/* FORM PENGUMPULAN */}
      <form
        onSubmit={handleSubmit}
        className="bg-surface-card border-[1.5px] border-ink rounded-xl p-5 shadow-[3px_3px_0px_#14171F] flex flex-col gap-4"
      >

        <h2 className="font-display text-xl font-bold text-ink">
          Kumpulkan tugas
        </h2>

        {/* NAMA TUGAS */}
        <label className="flex flex-col gap-1.5">

          <span className="font-mono text-xs font-bold uppercase">
            Nama tugas
          </span>

          <input
            type="text"
            value={taskTitle}
            maxLength={120}
            onChange={(e) => setTaskTitle(e.target.value)}
            placeholder="Contoh: Tugas Algoritma Minggu 3"
            className={inputClass}
          />

        </label>

        {/* PILIH FOLDER */}
        <label className="flex flex-col gap-1.5">

          <span className="font-mono text-xs font-bold uppercase">
            Folder
          </span>

          <select
            value={folderId}
            onChange={(e) => setFolderId(e.target.value)}
            className={inputClass}
          >

            <option value="">
              Tanpa folder
            </option>

            {folders.map((f) => (
              <option key={f.id} value={f.id}>
                {f.name}
              </option>
            ))}

          </select>

        </label>

        {/* NAMA MAHASISWA */}
        <label className="flex flex-col gap-1.5">

          <span className="font-mono text-xs font-bold uppercase">
            Nama kamu
          </span>

          <input
            type="text"
            value={studentName}
            maxLength={80}
            onChange={(e) => setStudentName(e.target.value)}
            placeholder="Nama lengkap atau panggilan"
            className={inputClass}
          />

        </label>

        {/* CATATAN */}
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

        {/* UPLOAD FILE */}
        <label className="flex flex-col gap-1.5">

          <span className="font-mono text-xs font-bold uppercase">
            File (maks 10 MB)
          </span>

          <input
            ref={fileInputRef}
            type="file"
            accept={TASK_ACCEPT}
            onChange={(e) =>
              setFile(e.target.files?.[0] || null)
            }
            className="w-full text-sm text-ink file:mr-3 file:min-h-[40px] file:px-3 file:rounded-lg file:border-[1.5px] file:border-ink file:bg-paper-bg file:font-mono file:text-xs file:font-bold file:uppercase"
          />

          <span className="text-xs text-ink-muted">
            {TASK_FORMAT_LABEL}
          </span>

        </label>

        {/* HONEYPOT ANTI BOT */}
        <div
          aria-hidden="true"
          className="absolute -left-[9999px] h-0 w-0 overflow-hidden"
        >

          <input
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={honeypot}
            onChange={(e) => setHoneypot(e.target.value)}
          />

        </div>

        {/* NOTIFIKASI */}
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
              <AlertCircle
                size={18}
                className="shrink-0 mt-0.5"
              />
            ) : (
              <CheckCircle2
                size={18}
                className="shrink-0 mt-0.5"
              />
            )}

            <span>{status.text}</span>

          </div>

        )}

        {/* TOMBOL KUMPULKAN */}
        <button
          type="submit"
          disabled={busy}
          className="min-h-[46px] px-4 rounded-lg border-[1.5px] border-ink bg-ink text-surface-card font-mono text-xs font-bold uppercase inline-flex items-center justify-center gap-2 disabled:opacity-60"
        >

          <UploadCloud size={16} />

          <span>
            {busy ? "Mengunggah..." : "Kumpulkan"}
          </span>

        </button>

      </form>

      {/* DAFTAR TUGAS */}
      <section
        className="flex flex-col gap-3"
        aria-label="Daftar tugas terkumpul"
      >

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">

          <h2 className="font-display text-xl font-bold text-ink">
            Tugas terkumpul ({initialSubmissions.length})
          </h2>

          {/* PENCARIAN */}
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

        {/* FILTER FOLDER */}
        {folders.length > 0 && (

          <div
            className="flex flex-wrap gap-2"
            aria-label="Filter folder"
          >

            {[
              {
                id: "all",
                label: `Semua (${initialSubmissions.length})`,
              },

              ...folders.map((f) => ({
                id: f.id,
                label: `${f.name} (${countFor(f.id)})`,
              })),

              ...(countNoFolder > 0
                ? [
                    {
                      id: "none",
                      label: `Tanpa folder (${countNoFolder})`,
                    },
                  ]
                : []),

            ].map((tab) => (

              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveFolder(tab.id)}
                className={`min-h-[38px] px-3 rounded-lg border-[1.5px] border-ink font-mono text-xs font-bold uppercase inline-flex items-center gap-1.5 ${
                  activeFolder === tab.id
                    ? "bg-ink text-surface-card"
                    : "bg-surface-card text-ink hover:bg-paper-bg"
                }`}
              >

                <Folder size={13} />

                <span>{tab.label}</span>

              </button>

            ))}

          </div>

        )}

        {/* DOWNLOAD ZIP */}
        {visible.length > 0 && (

          <button
            type="button"
            onClick={handleDownloadZip}
            disabled={zipBusy}
            className="self-start min-h-[40px] px-3 rounded-lg border-[1.5px] border-ink bg-marker-highlight text-ink font-mono text-xs font-bold uppercase inline-flex items-center gap-1.5 disabled:opacity-60"
          >

            <Archive size={14} />

            <span>
              {zipBusy
                ? "Menyiapkan ZIP..."
                : `Unduh yang tampil (${visible.length}) sebagai ZIP`}
            </span>

          </button>

        )}

        {/* ERROR MEMUAT DATA */}
        {loadError && (

          <div className="p-3 rounded-lg border-[1.5px] border-status-error bg-red-50 text-status-error text-sm">
            Gagal memuat daftar: {loadError}
          </div>

        )}

        {/* KONDISI DAFTAR */}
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

                {/* INFORMASI TUGAS */}
                <div className="flex items-start gap-3 min-w-0">

                  <FileText
                    size={22}
                    className="shrink-0 mt-0.5"
                  />

                  <div className="min-w-0">

                    <p className="font-bold text-ink break-words">
                      {s.task_title}
                    </p>

                    {/* NAMA FOLDER */}
                    {s.folder_id && folderNames[s.folder_id] && (

                      <span className="inline-flex items-center gap-1 font-mono text-[10px] font-bold uppercase px-2 py-0.5 rounded border border-ink bg-paper-bg">

                        <Folder size={11} />

                        {folderNames[s.folder_id]}

                      </span>

                    )}

                    {/* NAMA DAN TANGGAL */}
                    <p className="text-sm text-ink-muted break-words">
                      {s.student_name} ·{" "}
                      {new Date(s.created_at).toLocaleString("id-ID")}
                    </p>

                    {/* INFORMASI FILE */}
                    <p className="font-mono text-[11px] text-ink-muted break-all">
                      {s.file_name} · {formatFileSize(s.file_size)}
                    </p>

                    {/* CATATAN */}
                    {s.note && (

                      <p className="text-sm text-ink mt-1 whitespace-pre-wrap break-words">
                        {s.note}
                      </p>

                    )}

                  </div>

                </div>

                {/* TOMBOL DOWNLOAD */}
                {url && (

                  <a
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Unduh ${s.file_name}`}
                    className="shrink-0 min-h-[40px] px-3 rounded-lg border-[1.5px] border-ink bg-marker-highlight text-ink font-mono text-xs font-bold uppercase inline-flex items-center gap-1.5"
                  >

                    <Download size={14} />

                    <span className="hidden sm:inline">
                      Unduh
                    </span>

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
