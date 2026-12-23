import { Suspense } from "react";
import BoysClient from "../../components/boys/BoysClient";
import { getPublishedProfiles } from "../../lib/supabase/queries";
import { boysProfiles } from "../../data/boys/profiles";

export const metadata = {
  title: "Boys' Space — TI 1A UHAMKA",
  description:
    "Markas Boys' Space TI 1A: Tell Me (Player Card + Funfact), Archive Boys, dan NGL demo.",
};

async function BoysContent() {
  const dbProfiles = await getPublishedProfiles("boys");
  // Prioritas utama: data langsung dari Supabase backend.
  // Fallback: data contoh boysProfiles jika database masih kosong.
  const activeProfiles = dbProfiles && dbProfiles.length > 0 ? dbProfiles : boysProfiles;

  return (
    <BoysClient
      sliderProfiles={activeProfiles.slice(0, 34)}
      totalProfilesCount={activeProfiles.length}
    />
  );
}

export default function BoysPage() {
  return (
    <Suspense
      fallback={
        <div className="w-full max-w-[1120px] mx-auto px-4 md:px-10 py-10 font-mono text-xs uppercase">
          Memuat Boys&apos; Space...
        </div>
      }
    >
      <BoysContent />
    </Suspense>
  );
}
