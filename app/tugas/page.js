import { Suspense } from "react";
import { createClient } from "../../lib/supabase/server";
import TugasClient from "../../components/tugas/TugasClient";

export const metadata = {
  title: "Pengumpulan Tugas — TI 1A UHAMKA",
  description: "Kumpulkan dan unduh file tugas kelas TI 1A UHAMKA.",
};

async function TugasContent() {
  let submissions = [];
  let folders = [];
  let loadError = "";
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("task_submissions")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) loadError = error.message;
    else submissions = data || [];

    const { data: folderData } = await supabase
      .from("task_folders")
      .select("*")
      .order("name", { ascending: true });
    folders = folderData || [];
  } catch (err) {
    loadError = err.message;
  }

  return (
    <TugasClient
      initialSubmissions={submissions}
      folders={folders}
      loadError={loadError}
    />
  );
}

export default function TugasPage() {
  return (
    <Suspense
      fallback={
        <div className="w-full max-w-[780px] mx-auto px-4 py-10 font-mono text-xs uppercase">
          Memuat daftar tugas...
        </div>
      }
    >
      <TugasContent />
    </Suspense>
  );
}
