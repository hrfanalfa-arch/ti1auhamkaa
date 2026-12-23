"use client";

import { useState, useMemo } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  X,
  AlertCircle,
  CheckCircle2,
  Search,
  ExternalLink,
} from "lucide-react";
import { createClient } from "../../lib/supabase/client";

const SPACE_OPTIONS = ["Girls", "Boys"];
const KATEGORI_OPTIONS = ["Web Dev", "Mobile", "AI & Data"];
const STATUS_OPTIONS = ["AKTIF", "CUTI", "NONAKTIF"];

function emptyForm() {
  return {
    id: null,
    nim: "",
    nama: "",
    panggilan: "",
    domisili: "",
    asal: "",
    space: "Boys",
    kategori: "Web Dev",
    minatText: "",
    kelompok: "",
    peran_kelas: "Anggota Kelas",
    motto: "",
    bio: "",
    portfolio_url: "",
    status: "AKTIF",
    sort_order: 0,
    is_sample: false,
  };
}

// Hanya menerima link http/https. Kalau tanpa awalan, otomatis ditambah https://.
// Mengembalikan "" untuk kosong dan null untuk link yang tidak valid.
function normalizePortfolioUrl(value) {
  const text = (value || "").trim();
  if (!text) return "";
  const withProtocol = /^https?:\/\//i.test(text) ? text : `https://${text}`;
  try {
    const url = new URL(withProtocol);
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    return url.toString();
  } catch {
    return null;
  }
}

const inputClass =
  "w-full h-10 px-3 rounded-lg bg-paper-bg border-[1.5px] border-ink text-sm";
const labelClass = "block font-mono text-xs font-bold uppercase mb-1";

export default function AdminBiodataClient({ initialStudents = [] }) {
  const [students, setStudents] = useState(initialStudents);
  const [query, setQuery] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState(emptyForm());
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const [deletingBusy, setDeletingBusy] = useState(false);
  const [statusMsg, setStatusMsg] = useState(null);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return students;
    return students.filter(
      (s) =>
        s.nama.toLowerCase().includes(q) ||
        (s.panggilan || "").toLowerCase().includes(q) ||
        (s.nim || "").toLowerCase().includes(q)
    );
  }, [students, query]);

  function setField(key, value) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function openNew() {
    const maxOrder = students.reduce(
      (m, s) => Math.max(m, Number(s.sort_order) || 0),
      0
    );
    setForm({ ...emptyForm(), sort_order: maxOrder + 10 });
    setFormOpen(true);
    setStatusMsg(null);
  }

  function openEdit(s) {
    setForm({
      id: s.id,
      nim: s.nim || "",
      nama: s.nama || "",
      panggilan: s.panggilan || "",
      domisili: s.domisili || "",
      asal: s.asal || "",
      space: s.space || "Boys",
      kategori: s.kategori || "Web Dev",
      minatText: Array.isArray(s.minat) ? s.minat.join(", ") : "",
      kelompok: s.kelompok || "",
      peran_kelas: s.peran_kelas || "",
      motto: s.motto || "",
      bio: s.bio || "",
      portfolio_url: s.portfolio_url || "",
      status: s.status || "AKTIF",
      sort_order: Number(s.sort_order) || 0,
      is_sample: Boolean(s.is_sample),
    });
    setFormOpen(true);
    setStatusMsg(null);
  }

  async function handleSave(e) {
    e.preventDefault();
    if (saving) return;

    const nama = form.nama.trim();
    if (!nama) {
      setStatusMsg({ type: "error", text: "Nama lengkap wajib diisi." });
      return;
    }

    const portfolioUrl = normalizePortfolioUrl(form.portfolio_url);
    if (portfolioUrl === null) {
      setStatusMsg({
        type: "error",
        text: "Link portofolio tidak valid. Gunakan alamat seperti https://namamu.netlify.app.",
      });
      return;
    }

    setSaving(true);
    setStatusMsg(null);

    const payload = {
      nim: form.nim.trim(),
      nama,
      panggilan: form.panggilan.trim(),
      domisili: form.domisili.trim(),
      asal: form.asal.trim(),
      space: form.space,
      kategori: form.kategori,
      minat: form.minatText
        .split(",")
        .map((m) => m.trim())
        .filter(Boolean),
      kelompok: form.kelompok.trim(),
      peran_kelas: form.peran_kelas.trim(),
      motto: form.motto.trim(),
      bio: form.bio.trim(),
      portfolio_url: portfolioUrl,
      status: form.status,
      sort_order: Number(form.sort_order) || 0,
      is_sample: Boolean(form.is_sample),
    };

    try {
      const supabase = createClient();
      if (form.id) {
        const { data, error } = await supabase
          .from("students")
          .update(payload)
          .eq("id", form.id)
          .select("*")
          .single();
        if (error) throw new Error(error.message);
        setStudents((prev) => prev.map((s) => (s.id === form.id ? data : s)));
        setStatusMsg({
          type: "success",
          text: `Biodata "${nama}" berhasil diperbarui.`,
        });
      } else {
        const { data, error } = await supabase
          .from("students")
          .insert(payload)
          .select("*")
          .single();
        if (error) throw new Error(error.message);
        setStudents((prev) => [...prev, data]);
        setStatusMsg({
          type: "success",
          text: `Biodata "${nama}" berhasil ditambahkan.`,
        });
      }
      setFormOpen(false);
    } catch (err) {
      setStatusMsg({
        type: "error",
        text: `Gagal menyimpan biodata: ${err.message}`,
      });
    } finally {
      setSaving(false);
    }
  }

  async function handleConfirmDelete() {
    if (!deleting || deletingBusy) return;
    setDeletingBusy(true);
    setStatusMsg(null);
    try {
      const supabase = createClient();
      const { error } = await supabase
        .from("students")
        .delete()
        .eq("id", deleting.id);
      if (error) throw new Error(error.message);
      setStudents((prev) => prev.filter((s) => s.id !== deleting.id));
      setDeleting(null);
      setStatusMsg({ type: "success", text: "Biodata berhasil dihapus." });
    } catch (err) {
      setStatusMsg({
        type: "error",
        text: `Gagal menghapus biodata: ${err.message}`,
      });
    } finally {
      setDeletingBusy(false);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <header className="bg-surface-card border-[1.5px] border-ink rounded-xl p-5 shadow-[3px_3px_0px_#14171F] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl md:text-3xl font-bold text-ink">
            Kelola Biodata Mahasiswa
          </h1>
          <p className="text-sm text-ink-muted mt-1">
            Tambah, ubah, atau hapus biodata formal yang tampil di halaman
            Biodata ({students.length} data).
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="min-h-[42px] px-3.5 rounded-lg bg-ink text-surface-card border-[1.5px] border-ink font-mono text-xs font-bold uppercase inline-flex items-center justify-center gap-1.5 shrink-0"
        >
          <Plus size={15} />
          <span>Tambah Biodata</span>
        </button>
      </header>

      {statusMsg && (
        <div
          role="status"
          className={`p-3.5 rounded-lg border-[1.5px] flex items-start gap-2.5 text-sm font-medium ${
            statusMsg.type === "error"
              ? "border-status-error bg-red-50 text-status-error"
              : "border-ink bg-surface-card text-ink shadow-[2px_2px_0px_#14171F]"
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

      <div className="relative">
        <Search
          size={16}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted"
        />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Cari nama, panggilan, atau NIM..."
          className="w-full h-11 pl-9 pr-3 rounded-lg bg-surface-card border-[1.5px] border-ink text-sm"
        />
      </div>

      {visible.length === 0 ? (
        <div className="bg-surface-card border-[1.5px] border-dashed border-ink rounded-xl p-8 text-center">
          <p className="font-display text-lg font-bold text-ink">
            Belum ada biodata
          </p>
          <p className="text-sm text-ink-muted mt-1">
            Klik Tambah Biodata untuk menambahkan mahasiswa.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {visible.map((s) => (
            <article
              key={s.id}
              className="bg-surface-card border-[1.5px] border-ink rounded-xl p-4 flex flex-col justify-between gap-3"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-1.5 mb-1">
                  <span className="font-mono text-[10px] font-bold uppercase px-1.5 py-0.5 rounded border border-ink bg-paper-bg">
                    {s.space}
                  </span>
                  <span className="font-mono text-[10px] font-bold uppercase px-1.5 py-0.5 rounded border border-ink bg-paper-bg">
                    {s.kategori}
                  </span>
                  <span className="font-mono text-[10px] font-bold uppercase px-1.5 py-0.5 rounded border border-ink bg-paper-bg">
                    {s.status}
                  </span>
                  {s.is_sample && (
                    <span className="font-mono text-[10px] font-bold uppercase px-1.5 py-0.5 rounded border border-ink bg-yellow-200">
                      Contoh
                    </span>
                  )}
                </div>
                <h2 className="font-display text-lg font-bold text-ink truncate">
                  {s.nama}
                </h2>
                <p className="font-mono text-xs text-ink-muted">
                  {s.nim || "NIM belum diisi"}
                  {s.panggilan ? ` · ${s.panggilan}` : ""}
                </p>
                <p className="text-sm text-ink-muted mt-1">
                  {[s.kelompok, s.peran_kelas].filter(Boolean).join(" · ")}
                </p>
                {s.portfolio_url ? (
                  <a
                    href={s.portfolio_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1.5 inline-flex items-center gap-1 font-mono text-[11px] font-bold text-ink underline underline-offset-2 break-all"
                  >
                    <ExternalLink size={12} className="shrink-0" />
                    <span>Portofolio</span>
                  </a>
                ) : (
                  <p className="mt-1.5 font-mono text-[11px] text-ink-muted">
                    Portofolio belum diisi
                  </p>
                )}
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => openEdit(s)}
                  className="min-h-[38px] px-3 rounded-lg border-[1.5px] border-ink bg-paper-bg font-mono text-xs font-bold uppercase inline-flex items-center gap-1.5"
                >
                  <Pencil size={13} />
                  <span>Ubah</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDeleting(s)}
                  className="min-h-[38px] px-3 rounded-lg border-[1.5px] border-status-error text-status-error font-mono text-xs font-bold uppercase inline-flex items-center gap-1.5"
                >
                  <Trash2 size={13} />
                  <span>Hapus</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {formOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Form biodata mahasiswa"
          className="fixed inset-0 z-50 bg-ink/60 flex items-end sm:items-center justify-center p-0 sm:p-4"
        >
          <form
            onSubmit={handleSave}
            className="bg-surface-card border-[1.5px] border-ink rounded-t-2xl sm:rounded-xl w-full max-w-2xl max-h-[92vh] overflow-y-auto p-5 flex flex-col gap-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-ink">
                {form.id ? "Ubah Biodata" : "Tambah Biodata"}
              </h2>
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                aria-label="Tutup form"
                className="w-9 h-9 rounded-lg border-[1.5px] border-ink inline-flex items-center justify-center"
              >
                <X size={16} />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="sm:col-span-2">
                <label htmlFor="bio-nama" className={labelClass}>
                  Nama Lengkap *
                </label>
                <input
                  id="bio-nama"
                  type="text"
                  required
                  disabled={saving}
                  value={form.nama}
                  onChange={(e) => setField("nama", e.target.value)}
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="bio-panggilan" className={labelClass}>
                  Panggilan
                </label>
                <input
                  id="bio-panggilan"
                  type="text"
                  disabled={saving}
                  value={form.panggilan}
                  onChange={(e) => setField("panggilan", e.target.value)}
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="bio-nim" className={labelClass}>
                  NIM
                </label>
                <input
                  id="bio-nim"
                  type="text"
                  inputMode="numeric"
                  disabled={saving}
                  value={form.nim}
                  onChange={(e) => setField("nim", e.target.value)}
                  className={`${inputClass} font-mono`}
                />
              </div>

              <div>
                <label htmlFor="bio-space" className={labelClass}>
                  Space
                </label>
                <select
                  id="bio-space"
                  disabled={saving}
                  value={form.space}
                  onChange={(e) => setField("space", e.target.value)}
                  className={inputClass}
                >
                  {SPACE_OPTIONS.map((o) => (
                    <option key={o} value={o}>
                      {o}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="bio-kategori" className={labelClass}>
                  Kategori Minat
                </label>
                <select
                  id="bio-kategori"
                  disabled={saving}
                  value={form.kategori}
                  onChange={(e) => setField("kategori", e.target.value)}
                  className={inputClass}
                >
                  {KATEGORI_OPTIONS.map((o) => (
                    <option key={o} value={o}>
                      {o}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="bio-domisili" className={labelClass}>
                  Domisili
                </label>
                <input
                  id="bio-domisili"
                  type="text"
                  disabled={saving}
                  value={form.domisili}
                  onChange={(e) => setField("domisili", e.target.value)}
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="bio-asal" className={labelClass}>
                  Asal Sekolah
                </label>
                <input
                  id="bio-asal"
                  type="text"
                  disabled={saving}
                  value={form.asal}
                  onChange={(e) => setField("asal", e.target.value)}
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="bio-kelompok" className={labelClass}>
                  Kelompok
                </label>
                <input
                  id="bio-kelompok"
                  type="text"
                  disabled={saving}
                  value={form.kelompok}
                  onChange={(e) => setField("kelompok", e.target.value)}
                  placeholder="Contoh: Cluster 01 (Lab B)"
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="bio-peran" className={labelClass}>
                  Peran di Kelas
                </label>
                <input
                  id="bio-peran"
                  type="text"
                  disabled={saving}
                  value={form.peran_kelas}
                  onChange={(e) => setField("peran_kelas", e.target.value)}
                  className={inputClass}
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="bio-minat" className={labelClass}>
                  Minat (pisahkan dengan koma)
                </label>
                <input
                  id="bio-minat"
                  type="text"
                  disabled={saving}
                  value={form.minatText}
                  onChange={(e) => setField("minatText", e.target.value)}
                  placeholder="Frontend, UI Design"
                  className={inputClass}
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="bio-motto" className={labelClass}>
                  Motto
                </label>
                <input
                  id="bio-motto"
                  type="text"
                  disabled={saving}
                  value={form.motto}
                  onChange={(e) => setField("motto", e.target.value)}
                  className={inputClass}
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="bio-portfolio" className={labelClass}>
                  Link Portofolio
                </label>
                <input
                  id="bio-portfolio"
                  type="url"
                  inputMode="url"
                  disabled={saving}
                  value={form.portfolio_url}
                  onChange={(e) => setField("portfolio_url", e.target.value)}
                  placeholder="https://namamu.netlify.app"
                  className={inputClass}
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="bio-bio" className={labelClass}>
                  Bio Singkat
                </label>
                <textarea
                  id="bio-bio"
                  rows={3}
                  disabled={saving}
                  value={form.bio}
                  onChange={(e) => setField("bio", e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-paper-bg border-[1.5px] border-ink text-sm"
                />
              </div>

              <div>
                <label htmlFor="bio-status" className={labelClass}>
                  Status
                </label>
                <select
                  id="bio-status"
                  disabled={saving}
                  value={form.status}
                  onChange={(e) => setField("status", e.target.value)}
                  className={inputClass}
                >
                  {STATUS_OPTIONS.map((o) => (
                    <option key={o} value={o}>
                      {o}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="bio-order" className={labelClass}>
                  Urutan Tampil
                </label>
                <input
                  id="bio-order"
                  type="number"
                  disabled={saving}
                  value={form.sort_order}
                  onChange={(e) =>
                    setField("sort_order", Number(e.target.value))
                  }
                  className={inputClass}
                />
              </div>
            </div>

            <label className="inline-flex items-center gap-2 cursor-pointer text-sm bg-paper-bg p-3 rounded-lg border border-ink/30">
              <input
                type="checkbox"
                disabled={saving}
                checked={form.is_sample}
                onChange={(e) => setField("is_sample", e.target.checked)}
                className="w-4 h-4 accent-ink"
              />
              <span>Tandai sebagai data CONTOH</span>
            </label>

            <div className="flex gap-2 justify-end">
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                disabled={saving}
                className="min-h-[42px] px-4 rounded-lg border-[1.5px] border-ink bg-paper-bg font-mono text-xs font-bold uppercase"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={saving}
                className="min-h-[42px] px-4 rounded-lg border-[1.5px] border-ink bg-ink text-surface-card font-mono text-xs font-bold uppercase disabled:opacity-60"
              >
                {saving ? "Menyimpan..." : "Simpan"}
              </button>
            </div>
          </form>
        </div>
      )}

      {deleting && (
        <div
          role="alertdialog"
          aria-modal="true"
          aria-label="Konfirmasi hapus biodata"
          className="fixed inset-0 z-50 bg-ink/60 flex items-center justify-center p-4"
        >
          <div className="bg-surface-card border-[1.5px] border-ink rounded-xl w-full max-w-sm p-5 flex flex-col gap-4">
            <div>
              <h2 className="font-display text-lg font-bold text-ink">
                Hapus biodata?
              </h2>
              <p className="text-sm text-ink-muted mt-1">
                Biodata <strong>{deleting.nama}</strong> akan dihapus
                permanen dan tidak bisa dikembalikan.
              </p>
            </div>
            <div className="flex gap-2 justify-end">
              <button
                type="button"
                onClick={() => setDeleting(null)}
                disabled={deletingBusy}
                className="min-h-[40px] px-4 rounded-lg border-[1.5px] border-ink bg-paper-bg font-mono text-xs font-bold uppercase"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={deletingBusy}
                className="min-h-[40px] px-4 rounded-lg border-[1.5px] border-status-error bg-status-error text-white font-mono text-xs font-bold uppercase disabled:opacity-60"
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
