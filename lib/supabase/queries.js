import { createClient } from "./server";

/**
 * Mengambil profil yang sudah published & consent untuk ruang tertentu,
 * diurutkan featured terlebih dahulu lalu sort_order.
 */
export async function getPublishedProfiles(space) {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("space", space)
      .eq("published", true)
      .eq("consent", true)
      .order("featured", { ascending: false })
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false });

    if (error) return [];
    return data || [];
  } catch {
    return [];
  }
}

export async function getArchiveItems(space) {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("archive_items")
      .select("*")
      .eq("space", space)
      .order("featured", { ascending: false })
      .order("created_at", { ascending: false });

    if (error) return [];
    return data || [];
  } catch {
    return [];
  }
}

export async function getConfirmedContributors() {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("contributors")
      .select("*")
      .eq("confirmed", true)
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: true });

    if (error) return [];
    return data || [];
  } catch {
    return [];
  }
}
