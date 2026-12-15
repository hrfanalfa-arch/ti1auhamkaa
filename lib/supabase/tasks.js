export const TASK_BUCKET = "tugas";
export const MAX_TASK_FILE_BYTES = 10 * 1024 * 1024; // 10 MB

// Ekstensi yang diizinkan -> MIME type (harus sama dengan bucket "tugas")
const EXT_TO_MIME = {
  pdf: "application/pdf",
  doc: "application/msword",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ppt: "application/vnd.ms-powerpoint",
  pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  xls: "application/vnd.ms-excel",
  xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  zip: "application/zip",
  txt: "text/plain",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
};

export const TASK_ACCEPT = Object.keys(EXT_TO_MIME)
  .map((ext) => `.${ext}`)
  .join(",");

export const TASK_FORMAT_LABEL =
  "PDF, Word, PowerPoint, Excel, ZIP, TXT, JPG/PNG/WEBP";

function getExtension(name) {
  const parts = String(name || "").toLowerCase().split(".");
  return parts.length > 1 ? parts.pop() : "";
}

/**
 * Menentukan MIME type dari ekstensi (file.type dari browser kadang kosong).
 */
export function resolveTaskMime(file) {
  return EXT_TO_MIME[getExtension(file?.name)] || "";
}

export function validateTaskFile(file) {
  if (!file) return "Pilih file tugas dulu.";
  if (!resolveTaskMime(file)) {
    return `Format file tidak didukung. Gunakan ${TASK_FORMAT_LABEL}.`;
  }
  if (file.size <= 0) return "File kosong.";
  if (file.size > MAX_TASK_FILE_BYTES) {
    return "Ukuran file maksimal 10 MB.";
  }
  return null;
}

/**
 * Path acak berbasis UUID agar nama file asli tidak dipakai sebagai kunci storage.
 */
export function generateTaskPath(file) {
  const ext = getExtension(file.name).replace(/[^a-z0-9]/g, "") || "bin";
  const uuid =
    typeof crypto !== "undefined" && crypto.randomUUID
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  return `submissions/${uuid}.${ext}`;
}

export function getTaskFileUrl(path) {
  const baseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!path || !baseUrl) return null;
  return `${baseUrl}/storage/v1/object/public/${TASK_BUCKET}/${path.replace(/^\/+/, "")}`;
}

export function formatFileSize(bytes) {
  const n = Number(bytes) || 0;
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(0)} KB`;
  return `${(n / (1024 * 1024)).toFixed(1)} MB`;
}
