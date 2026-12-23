import { Suspense } from "react";
import { createClient } from "../../../lib/supabase/server";
import AdminTugasClient from "../../../components/admin/AdminTugasClient";

export const metadata = {
  title: "Kelola Tugas — Admin TI 1A UHAMKA",
};

async function AdminTugasContent() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("task_submissions")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    return (
      <div className="bg-surface-card border-[1.5px] border-status-error rounded-xl p-5 text-sm text-status-error">
        Gagal memuat tugas: {error.message}
      </div>
    );
  }

  const { data: folders } = await supabase
    .from("task_folders")
    .select("*")
    .order("name", { ascending: true });

  return (
    <AdminTugasClient
      initialSubmissions={data || []}
      initialFolders={folders || []}
    />
  );
}

export default function AdminTugasPage() {
  return (
    <Suspense
      fallback={
        <div className="bg-surface-card border-[1.5px] border-ink rounded-xl p-6 font-mono text-xs uppercase">
          Memuat tugas...
        </div>
      }
    >
      <AdminTugasContent />
    </Suspense>
  );
}
