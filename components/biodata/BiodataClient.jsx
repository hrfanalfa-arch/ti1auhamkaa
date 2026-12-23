"use client";

import { useState, useMemo, useEffect } from "react";
import {
  Search,
  Check,
  User,
  ArrowRight,
  Eye,
  Printer,
  Shield,
  GraduationCap,
  X,
  ArrowLeft,
  ExternalLink,
} from "lucide-react";
import Container from "../ui/Container";
import { students as fallbackStudents } from "../../data/students";
import { classInfo } from "../../data/classInfo";

// Hanya link http/https yang ditampilkan sebagai tombol portofolio.
function safePortfolioUrl(value) {
  if (!value) return null;
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:"
      ? url.toString()
      : null;
  } catch {
    return null;
  }
}

const filterOptions = [
  "Semua",
  "A–Z Urut",
  "Girls",
  "Boys",
  "Web Dev",
  "Mobile",
  "AI & Data",
];

export default function BiodataClient({ students: studentsProp }) {
  const students = studentsProp && studentsProp.length > 0 ? studentsProp : fallbackStudents;
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState("Semua");
  const [selectedStudent, setSelectedStudent] = useState(null);

  const filteredStudents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    let list = students.filter((s) => {
      const matchesQuery =
        !q ||
        s.nama.toLowerCase().includes(q) ||
        s.panggilan.toLowerCase().includes(q) ||
        s.nim.toLowerCase().includes(q) ||
        s.asal.toLowerCase().includes(q);

      if (!matchesQuery) return false;

      if (activeFilter === "Semua" || activeFilter === "A–Z Urut") return true;
      if (activeFilter === "Girls" || activeFilter === "Boys") {
        return s.space === activeFilter;
      }
      return s.kategori === activeFilter;
    });

    if (activeFilter === "A–Z Urut") {
      list = [...list].sort((a, b) => a.nama.localeCompare(b.nama));
    }

    return list;
  }, [students, searchQuery, activeFilter]);

  useEffect(() => {
    function onKeyDown(e) {
      if (e.key === "Escape") setSelectedStudent(null);
    }
    if (selectedStudent) {
      window.addEventListener("keydown", onKeyDown);
      document.body.style.overflow = "hidden";
    }
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [selectedStudent]);

  return (
    <Container className="py-6 md:py-10 flex flex-col gap-8">
      {/* Header */}
      <header className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-[11px] tracking-wider text-ink-muted uppercase border-[1.5px] border-ink px-2.5 py-0.5 rounded-full bg-surface-card">
            [ DIREKTORI FORMAL · SEMESTER 1 ]
          </span>
          <span className="font-mono text-[11px] font-bold bg-ink text-surface-card px-2.5 py-0.5 rounded border-[1.5px] border-ink shadow-[2px_2px_0px_#5B6170]">
            ARSIP MAHASISWA
          </span>
        </div>

        <h1 className="font-display text-3xl md:text-[40px] font-bold text-ink leading-tight mt-1">
          <span className="relative inline-block px-1 z-10">
            <span className="relative z-10">Biodata</span>
            <span
              aria-hidden="true"
              className="absolute inset-x-0 bottom-1 h-3.5 bg-marker-highlight -z-0 -rotate-1 rounded-sm"
            />
          </span>{" "}
          Mahasiswa TI 1A
        </h1>

        <p className="text-sm md:text-base text-ink-muted max-w-[660px] leading-relaxed">
          Direktori biodata formal anak kelas TI 1A UHAMKA untuk memudahkan
          dosen dan rekan kelas mengecek identitas akademik, asal sekolah, dan
          kelompok praktikum. (Saat ini menggunakan entri contoh).
        </p>
      </header>

      {/* Search & Filter Controls */}
      <section aria-label="Pencarian dan Filter Biodata" className="flex flex-col gap-3 no-print">
        <div className="relative w-full">
          <Search
            size={18}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted"
          />
          <label htmlFor="directory-search" className="sr-only">
            Cari nama, NIM, atau asal sekolah mahasiswa
          </label>
          <input
            id="directory-search"
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari nama, NIM, atau asal sekolah..."
            className="w-full h-12 pl-11 pr-16 bg-surface-card border-[1.5px] border-ink rounded-lg text-sm md:text-base text-ink placeholder:text-ink-muted focus:outline-none focus:ring-2 focus:ring-ink"
          />
          <span className="absolute right-3 top-1/2 -translate-y-1/2 font-mono text-[10px] text-ink-muted bg-paper-bg px-1.5 py-0.5 rounded border border-ink/30">
            NIM
          </span>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1">
          {filterOptions.map((option) => {
            const active = activeFilter === option;
            return (
              <button
                key={option}
                type="button"
                onClick={() => setActiveFilter(option)}
                className={`shrink-0 min-h-[38px] px-3.5 py-1.5 rounded-full font-mono text-xs border-[1.5px] border-ink inline-flex items-center gap-1.5 transition-all ${
                  active
                    ? "bg-ink text-surface-card font-bold"
                    : "bg-surface-card text-ink hover:bg-surface-container"
                }`}
              >
                {active && <Check size={14} strokeWidth={2.5} />}
                <span>
                  {option === "Semua" ? `Semua (${students.length})` : option}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Formal Student Cards Grid (Replaces Carousel) */}
      <section aria-label="Grid Biodata Mahasiswa">
        {filteredStudents.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredStudents.map((student) => (
              <article
                key={student.id}
                className="bg-surface-card border-[1.5px] border-ink rounded-xl p-4 flex flex-col justify-between gap-4 hover:shadow-[3px_3px_0px_#14171F] transition-shadow"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 border-b border-ink/15 pb-2.5 mb-3">
                    <span className="font-mono text-[11px] font-bold bg-paper-bg border border-ink px-2 py-0.5 rounded text-ink">
                      NIM: {student.nim}
                    </span>
                    <span className="font-mono text-[10px] text-ink-muted uppercase">
                      [ CONTOH ]
                    </span>
                  </div>

                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-14 h-14 shrink-0 rounded-lg bg-[#D9DBD5] border-[1.5px] border-ink flex flex-col items-center justify-center">
                      <User size={22} className="text-ink/70" />
                    </div>
                    <div className="min-w-0">
                      <h2 className="font-display text-lg font-bold text-ink leading-tight truncate">
                        {student.nama}
                      </h2>
                      <p className="font-mono text-[11px] text-ink-muted truncate">
                        {student.panggilan} · {student.domisili}
                      </p>
                      <span className="inline-block mt-1 font-mono text-[10px] font-bold px-1.5 py-0.5 rounded bg-paper-bg border border-ink/40">
                        {student.kategori}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 bg-paper-bg p-2.5 rounded-lg border border-ink/20 text-xs">
                    <div>
                      <span className="block font-mono text-[9px] text-ink-muted uppercase">
                        Asal Sekolah
                      </span>
                      <span className="font-bold text-ink truncate block">
                        {student.asal}
                      </span>
                    </div>
                    <div>
                      <span className="block font-mono text-[9px] text-ink-muted uppercase">
                        Kelompok
                      </span>
                      <span className="font-bold text-ink truncate block">
                        {student.kelompok}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="no-print flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedStudent(student)}
                    className="w-full min-h-[42px] bg-ink text-surface-card rounded-lg text-sm font-bold flex items-center justify-center gap-1.5 border-[1.5px] border-ink hover:opacity-90 transition-opacity"
                  >
                    <span>Lihat Profil Lengkap</span>
                    <ArrowRight size={15} />
                  </button>
                  {safePortfolioUrl(student.portfolioUrl) && (
                    <a
                      href={safePortfolioUrl(student.portfolioUrl)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full min-h-[42px] bg-paper-bg text-ink rounded-lg text-sm font-bold flex items-center justify-center gap-1.5 border-[1.5px] border-ink hover:shadow-[2px_2px_0px_#14171F] transition-shadow"
                    >
                      <span>Lihat Portofolio</span>
                      <ExternalLink size={15} />
                    </a>
                  )}
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="w-full bg-paper-bg border-[1.5px] border-dashed border-ink rounded-xl p-8 text-center">
            <p className="font-display text-lg font-bold text-ink mb-1">
              Tidak ada mahasiswa ditemukan
            </p>
            <p className="text-sm text-ink-muted">
              Coba kata kunci lain atau ubah filter di atas.
            </p>
          </div>
        )}
      </section>

      {/* Academic Summary Card */}
      <section className="bg-surface-card border-[1.5px] border-ink rounded-xl p-4 md:p-5 flex flex-col gap-2.5 shadow-[2px_2px_0px_#14171F]">
        <div className="flex items-center gap-2">
          <GraduationCap size={20} className="text-ink" />
          <h2 className="font-display text-lg md:text-xl font-bold text-ink">
            Catatan Akademik Kelas
          </h2>
        </div>
        <p className="text-sm text-ink-muted leading-relaxed">
          Data di halaman ini adalah prototipe direktori formal untuk{" "}
          <strong className="text-ink">
            {classInfo.className} {classInfo.program} {classInfo.university}
          </strong>{" "}
          ({classInfo.semester}).
        </p>
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <span className="font-mono text-[11px] bg-paper-bg px-2.5 py-1 rounded border border-ink text-ink font-bold">
            {classInfo.totalStudentsLabel}
          </span>
          <span className="font-mono text-[11px] bg-paper-bg px-2.5 py-1 rounded border border-ink text-ink-muted">
            {classInfo.practicumGroupsLabel}
          </span>
          <span className="font-mono text-[11px] bg-paper-bg px-2.5 py-1 rounded border border-ink text-ink-muted">
            {classInfo.coordinatorPlaceholder}
          </span>
        </div>
      </section>

      {/* Quick Directory Index for Lecturers */}
      <section aria-label="Daftar Cepat Mahasiswa" className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-xl md:text-2xl font-bold text-ink">
              Daftar Cepat (Index)
            </h2>
            <p className="font-mono text-xs text-ink-muted">
              Tabel rujukan ringkas untuk Dosen &amp; Komti
            </p>
          </div>

          <button
            type="button"
            onClick={() => window.print()}
            className="no-print font-mono text-xs font-bold border-[1.5px] border-ink bg-surface-card px-3 py-2 rounded-lg inline-flex items-center gap-1.5 hover:bg-surface-container transition-colors"
          >
            <Printer size={15} />
            <span>Cetak / PDF</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          {students.map((student, idx) => (
            <div
              key={student.id}
              className="bg-surface-card border-[1.5px] border-ink rounded-lg p-3 flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 shrink-0 rounded-lg bg-paper-bg border border-ink flex items-center justify-center font-mono text-sm font-bold text-ink">
                  {String(idx + 1).padStart(2, "0")}
                </div>
                <div className="min-w-0 flex flex-col">
                  <span className="font-display text-sm md:text-base font-bold text-ink truncate">
                    {student.nama}
                  </span>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="font-mono text-[11px] text-ink-muted">
                      NIM: {student.nim}
                    </span>
                    <span className="text-ink-muted">·</span>
                    <span className="font-mono text-[10px] font-bold text-ink">
                      {student.kelompok}
                    </span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedStudent(student)}
                aria-label={`Lihat detail ${student.nama}`}
                className="no-print min-h-[36px] min-w-[36px] p-2 bg-paper-bg rounded border border-ink text-ink flex items-center justify-center hover:bg-ink hover:text-surface-card transition-colors shrink-0"
              >
                <Eye size={16} />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Privacy Disclaimer */}
      <aside className="bg-paper-bg border-[1.5px] border-dashed border-ink/40 p-4 rounded-xl flex flex-col gap-1.5">
        <div className="flex items-center gap-1.5 text-ink">
          <Shield size={17} />
          <span className="font-mono text-xs font-bold uppercase tracking-wider">
            Perhatian Privasi Data Kelas
          </span>
        </div>
        <p className="text-xs md:text-sm leading-relaxed text-ink-muted">
          Seluruh entri biodata pada prototipe V1/V2 ini menggunakan data contoh.
          Data mahasiswa asli hanya ditampilkan dengan persetujuan pemilik data
          dan tanpa informasi sensitif seperti nomor HP atau alamat rumah.
        </p>
      </aside>

      {/* Formal Profile Detail Modal */}
      {selectedStudent && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Detail biodata ${selectedStudent.nama}`}
          onClick={() => setSelectedStudent(null)}
          className="fixed inset-0 z-50 bg-ink/70 backdrop-blur-[2px] flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-surface-card border-[1.5px] border-ink rounded-xl p-5 shadow-[4px_4px_0px_#14171F] max-h-[88vh] overflow-y-auto flex flex-col gap-4"
          >
            <div className="flex items-center justify-between border-b-[1.5px] border-ink pb-3">
              <div className="flex items-center gap-2">
                <span className="font-mono text-[11px] font-bold bg-ink text-surface-card px-2 py-0.5 rounded border border-ink">
                  NIM: {selectedStudent.nim}
                </span>
                <span className="font-mono text-[10px] text-ink-muted uppercase">
                  [ CONTOH ]
                </span>
              </div>
              <button
                type="button"
                onClick={() => setSelectedStudent(null)}
                aria-label="Tutup modal biodata"
                className="w-8 h-8 rounded border-[1.5px] border-ink bg-paper-bg flex items-center justify-center text-ink hover:bg-ink hover:text-surface-card"
              >
                <X size={18} />
              </button>
            </div>

            <div className="flex items-center gap-4">
              <div className="w-20 h-20 shrink-0 rounded-xl bg-[#D9DBD5] border-[1.5px] border-ink flex flex-col items-center justify-center">
                <User size={28} className="text-ink/70" />
                <span className="font-mono text-[8px] font-bold text-ink-muted mt-0.5">
                  CONTOH
                </span>
              </div>
              <div className="min-w-0">
                <h3 className="font-display text-xl font-bold text-ink">
                  {selectedStudent.nama}
                </h3>
                <p className="font-mono text-xs text-ink-muted mt-0.5">
                  {selectedStudent.panggilan} · {selectedStudent.domisili}
                </p>
                <span className="inline-block mt-1.5 font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-marker-highlight border border-ink text-ink">
                  {selectedStudent.peranKelas}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5 bg-paper-bg p-3 rounded-lg border-[1.5px] border-ink/30 text-sm">
              <div>
                <span className="block font-mono text-[10px] text-ink-muted uppercase">
                  Asal Sekolah
                </span>
                <span className="font-bold text-ink">{selectedStudent.asal}</span>
              </div>
              <div>
                <span className="block font-mono text-[10px] text-ink-muted uppercase">
                  Kelompok Lab
                </span>
                <span className="font-bold text-ink">
                  {selectedStudent.kelompok}
                </span>
              </div>
              <div>
                <span className="block font-mono text-[10px] text-ink-muted uppercase">
                  Ruang
                </span>
                <span className="font-bold text-ink">
                  {selectedStudent.space}&apos; Space
                </span>
              </div>
              <div>
                <span className="block font-mono text-[10px] text-ink-muted uppercase">
                  Fokus
                </span>
                <span className="font-bold text-ink">
                  {selectedStudent.kategori}
                </span>
              </div>
            </div>

            <div>
              <span className="block font-mono text-[10px] text-ink-muted uppercase mb-1">
                Ringkasan Biodata
              </span>
              <p className="text-sm text-ink leading-relaxed">
                {selectedStudent.bio}
              </p>
            </div>

            <div className="bg-paper-bg border border-ink rounded-lg p-3">
              <span className="block font-mono text-[10px] text-ink-muted uppercase mb-1">
                Motto
              </span>
              <p className="text-sm font-medium italic text-ink">
                “{selectedStudent.motto}”
              </p>
            </div>

            {safePortfolioUrl(selectedStudent.portfolioUrl) && (
              <a
                href={safePortfolioUrl(selectedStudent.portfolioUrl)}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[42px] bg-ink text-surface-card rounded-lg text-sm font-bold flex items-center justify-center gap-1.5 border-[1.5px] border-ink hover:opacity-90 transition-opacity"
              >
                <span>Lihat Portofolio</span>
                <ExternalLink size={15} />
              </a>
            )}

            <div className="flex items-center justify-between gap-2 pt-2 border-t border-ink/15">
              <button
                type="button"
                onClick={() => {
                  const idx = students.findIndex(
                    (s) => s.id === selectedStudent.id
                  );
                  const prev =
                    students[(idx - 1 + students.length) % students.length];
                  setSelectedStudent(prev);
                }}
                className="min-h-[40px] px-3 rounded-lg border-[1.5px] border-ink bg-paper-bg font-mono text-xs font-bold inline-flex items-center gap-1"
              >
                <ArrowLeft size={14} />
                <span>Sebelumnya</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  const idx = students.findIndex(
                    (s) => s.id === selectedStudent.id
                  );
                  const next = students[(idx + 1) % students.length];
                  setSelectedStudent(next);
                }}
                className="min-h-[40px] px-3 rounded-lg border-[1.5px] border-ink bg-ink text-surface-card font-mono text-xs font-bold inline-flex items-center gap-1"
              >
                <span>Berikutnya</span>
                <ArrowRight size={14} />
              </button>
            </div>
          </div>
        </div>
      )}
    </Container>
  );
}
