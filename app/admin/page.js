import { Suspense } from "react";
import Link from "next/link";
import { Images, Users, Archive, AlertTriangle, ArrowRight, GraduationCap } from "lucide-react";
import { createClient } from "../../lib/supabase/server";

export const metadata = {
  title: "Dashboard Admin — TI 1A UHAMKA",
  description: "Ringkasan konten dan statistik admin website kelas TI 1A UHAMKA.",
};

async function AdminSummaryContent() {
  const supabase = await createClient();

  const [
    galleryRes,
    girlsRes,
    boysRes,
    archiveRes,
    biodataRes,
    pendingProfilesRes,
  ] = await Promise.all([
    supabase.from("gallery_photos").select("id", { count: "exact", head: true }),
    supabase
      .from("profiles")
      .select("id", { count: "exact", head: true })
      .eq("space", "girls"),
    supabase
      .from("profiles")
      .select("id", { count: "exact", head: true })
      .eq("space", "boys"),
    supabase.from("archive_items").select("id", { count: "exact", head: true }),
    supabase.from("students").select("id", { count: "exact", head: true }),
    supabase
      .from("profiles")
      .select("id", { count: "exact", head: true })
      .or("published.eq.false,consent.eq.false"),
  ]);

  const stats = [
    {
      label: "Foto Gallery",
      value: galleryRes.count ?? 0,
      href: "/admin/gallery",
      Icon: Images,
      note: "Kelola & upload foto kelas",
    },
    {
      label: "Biodata Mahasiswa",
      value: biodataRes.count ?? 0,
      href: "/admin/biodata",
      Icon: GraduationCap,
      note: "Biodata & link portofolio",
    },
    {
      label: "Profil Girls",
      value: girlsRes.count ?? 0,
      href: "/admin/profiles",
      Icon: Users,
      note: "Tell Me & Funfact Girls",
    },
    {
      label: "Profil Boys",
      value: boysRes.count ?? 0,
      href: "/admin/profiles",
      Icon: Users,
      note: "Player Card & Funfact Boys",
    },
    {
      label: "Item Archive",
      value: archiveRes.count ?? 0,
      href: "/admin/archive",
      Icon: Archive,
      note: "Archive Girls & Boys",
    },
  ];

  const pendingCount = pendingProfilesRes.count ?? 0;

  return (
    <div className="flex flex-col gap-6">
      <header className="bg-surface-card border-[1.5px] border-ink rounded-xl p-5 shadow-[3px_3px_0px_#14171F]">
        <h1 className="font-display text-2xl md:text-3xl font-bold text-ink">
          Ringkasan Konten
        </h1>
        <p className="text-sm text-ink-muted mt-1">
          Pantau jumlah konten yang tersimpan di database Supabase dan kelola
          tiap modul dari sini.
        </p>
      </header>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {stats.map(({ label, value, href, Icon, note }) => (
          <Link
            key={label}
            href={href}
            className="bg-surface-card border-[1.5px] border-ink rounded-xl p-5 flex items-center justify-between gap-4 hover:-translate-y-0.5 transition-transform"
          >
            <div>
              <span className="font-mono text-xs font-bold uppercase text-ink-muted">
                {label}
              </span>
              <p className="font-display text-3xl font-bold text-ink mt-1">
                {value}
              </p>
              <span className="text-xs text-ink-muted">{note}</span>
            </div>
            <div className="w-12 h-12 rounded-lg bg-paper-bg border-[1.5px] border-ink flex items-center justify-center shrink-0">
              <Icon size={22} />
            </div>
          </Link>
        ))}
      </div>

      {/* Pending Consent / Unpublished Alert */}
      <div className="bg-surface-card border-[1.5px] border-ink rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-lg bg-marker-highlight border-[1.5px] border-ink flex items-center justify-center shrink-0">
            <AlertTriangle size={18} className="text-ink" />
          </div>
          <div>
            <h2 className="font-display text-base font-bold text-ink">
              Profil Belum Published atau Belum Consent: {pendingCount}
            </h2>
            <p className="text-xs md:text-sm text-ink-muted">
              Profil hanya tampil ke publik jika keduanya (<code>published</code>{" "}
              dan <code>consent</code>) aktif.
            </p>
          </div>
        </div>

        <Link
          href="/admin/profiles"
          className="shrink-0 min-h-[40px] px-4 rounded-lg bg-ink text-surface-card font-mono text-xs font-bold uppercase inline-flex items-center gap-1.5"
        >
          <span>Cek Profil</span>
          <ArrowRight size={14} />
        </Link>
      </div>
    </div>
  );
}

export default function AdminHomePage() {
  return (
    <Suspense
      fallback={
        <div className="bg-surface-card border-[1.5px] border-ink rounded-xl p-6 font-mono text-xs uppercase">
          Memuat ringkasan admin...
        </div>
      }
    >
      <AdminSummaryContent />
    </Suspense>
  );
}
