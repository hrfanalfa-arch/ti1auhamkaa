import { Suspense } from "react";
import BiodataClient from "../../components/biodata/BiodataClient";
import { createClient } from "../../lib/supabase/server";

export const metadata = {
  title: "Biodata Mahasiswa & Info Kelas — TI 1A UHAMKA",
  description:
    "Direktori biodata mahasiswa, kelompok praktikum, dan catatan akademik kelas TI 1A UHAMKA.",
};

function mapStudent(row) {
  return {
    id: row.id,
    nim: row.nim || "",
    nama: row.nama || "",
    panggilan: row.panggilan || "",
    domisili: row.domisili || "",
    asal: row.asal || "",
    space: row.space,
    kategori: row.kategori || "",
    minat: Array.isArray(row.minat) ? row.minat : [],
    kelompok: row.kelompok || "",
    peranKelas: row.peran_kelas || "",
    motto: row.motto || "",
    bio: row.bio || "",
    portfolioUrl: row.portfolio_url || "",
    status: row.status || "AKTIF",
    isSample: Boolean(row.is_sample),
  };
}

// Data dibaca saat halaman diminta (bukan saat build), mengikuti pola
// halaman admin: komponen async dibungkus Suspense, tanpa try/catch di
// sekitar akses cookies/database.
async function BiodataContent() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("students")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });

  const students = !error && data ? data.map(mapStudent) : null;
  return <BiodataClient students={students} />;
}

export default function BiodataPage() {
  return (
    <Suspense
      fallback={
        <div className="p-6 font-mono text-xs uppercase">
          Memuat biodata...
        </div>
      }
    >
      <BiodataContent />
    </Suspense>
  );
}
