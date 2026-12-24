
import { Suspense } from "react";
import HeroSection from "../components/home/HeroSection";
import ClassInfoSection from "../components/home/ClassInfoSection";
import ExploreSection from "../components/home/ExploreSection";
import MemorySection from "../components/home/MemorySection";
import NglWallSection from "../components/home/NglWallSection";
import ClosingSection from "../components/home/ClosingSection";
import { createClient } from "../lib/supabase/server";

type HomeSlotRow = {
  key: string;
  image_path: string | null;
  caption: string;
  alt: string;
};

type GalleryPhotoRow = {
  id: string;
  image_path: string;
  width: number;
  height: number;
  caption: string;
  sample: boolean;
};

type NglWallRow = {
  id: string;
  space: string;
  message: string;
  created_at: string;
};

async function HomeContent() {
  let homeSlots: Record<string, HomeSlotRow> = {};
  let homeGallery: GalleryPhotoRow[] = [];
  let nglWall: NglWallRow[] = [];

  try {
    const supabase = await createClient();
    const [slotsRes, galleryRes, nglRes] = await Promise.all([
      supabase.from("home_slots").select("*"),
      supabase
        .from("gallery_photos")
        .select("*")
        .eq("show_on_home", true)
        .order("created_at", { ascending: false })
        .limit(6),
      supabase
        .from("ngl_messages")
        .select("id, space, message, created_at")
        .eq("show_on_home", true)
        .order("created_at", { ascending: false })
        .limit(12),
    ]);

    (slotsRes.data as HomeSlotRow[] | null)?.forEach((s) => {
      homeSlots[s.key] = s;
    });
    homeGallery = (galleryRes.data as GalleryPhotoRow[] | null) || [];
    nglWall = (nglRes.data as NglWallRow[] | null) || [];
  } catch {
    homeSlots = {};
    homeGallery = [];
    nglWall = [];
  }

  return (
    <>
      <HeroSection homeSlots={homeSlots} />
      <ExploreSection />
      <MemorySection
        photos={homeGallery}
        featuredMemory={homeSlots["featured-memory"] || null}
      />
      <NglWallSection messages={nglWall} />
      <ClassInfoSection />
      <ClosingSection />
    </>
  );
}

export default function Home() {
  return (
    <Suspense
      fallback={
        <>
          <HeroSection />
          <ExploreSection />
          <MemorySection />
          <ClassInfoSection />
          <ClosingSection />
        </>
      }
    >
      <HomeContent />
    </Suspense>
  );
}
