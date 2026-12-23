import { Suspense } from "react";
import { createClient } from "../../../lib/supabase/server";
import AdminBiodataClient from "../../../components/admin/AdminBiodataClient";

export const metadata = {
  title: "Kelola Biodata — Admin TI 1A UHAMKA",
};

async function AdminBiodataContent() {
  const supabase = await createClient();
  const { data: students, error } = await supabase
    .from("students")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });

  if (error) {
    return (
      <div className="bg-surface-card border-[1.5px] border-status-error rounded-xl p-5 text-sm text-status-error">
        Gagal memuat biodata: {error.message}. Pastikan migrasi
        005_students.sql sudah dijalankan di Supabase.
      </div>
    );
  }

  return <AdminBiodataClient initialStudents={students || []} />;
}

export default function AdminBiodataPage() {
  return (
    <Suspense
      fallback={
        <div className="bg-surface-card border-[1.5px] border-ink rounded-xl p-6 font-mono text-xs uppercase">
          Memuat data biodata...
        </div>
      }
    >
      <AdminBiodataContent />
    </Suspense>
  );
}
