import { getSupabaseAdmin } from "../config/supabase.js";
import { AppError } from "../utils/errors.js";

const ALLOWED_BUCKETS = new Set([
  "restaurant-logos",
  "restaurant-banners",
  "food-images",
  "user-avatars",
  "review-images",
]);

const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

const MAX_BYTES = 5 * 1024 * 1024; // 5 MB

export async function uploadBase64Image(params: {
  bucket: string;
  mimeType: string;
  base64Data: string;
  ownerId: string;
}) {
  if (!ALLOWED_BUCKETS.has(params.bucket)) {
    throw new AppError("Invalid storage bucket", 400, "INVALID_BUCKET");
  }
  if (!ALLOWED_MIME_TYPES.has(params.mimeType)) {
    throw new AppError("Only JPEG, PNG, and WebP images are allowed", 400, "INVALID_FILE_TYPE");
  }

  const clean = params.base64Data.replace(/^data:image\/\w+;base64,/, "");
  const buffer = Buffer.from(clean, "base64");
  if (buffer.byteLength === 0 || buffer.byteLength > MAX_BYTES) {
    throw new AppError("Image size must be between 1 byte and 5 MB", 400, "INVALID_FILE_SIZE");
  }

  const ext = params.mimeType === "image/png" ? "png" : params.mimeType === "image/webp" ? "webp" : "jpg";
  const filePath = `${params.ownerId}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

  const supabase = getSupabaseAdmin();
  const { error } = await supabase.storage
    .from(params.bucket)
    .upload(filePath, buffer, { contentType: params.mimeType, upsert: false });

  if (error) {
    throw new AppError("Failed to upload image", 500, "UPLOAD_FAILED");
  }

  const { data } = supabase.storage.from(params.bucket).getPublicUrl(filePath);
  return { path: filePath, url: data.publicUrl };
}
