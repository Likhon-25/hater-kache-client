// Client-side helper for uploading images through /api/upload.
//
// Vercel Functions reject request bodies larger than 4.5 MB with a plain-text
// 413 response before the request reaches our route handler, so we keep every
// upload safely under that limit: large photos are resized/re-encoded in the
// browser first, and any non-JSON error response is turned into a readable
// message instead of a JSON parse error.

import { translateMessage } from "@/lib/i18n";

export const MAX_UPLOAD_BYTES = 4 * 1024 * 1024;
export const MAX_UPLOAD_LABEL = "৪ MB";

const MAX_DIMENSION = 2560;
const JPEG_QUALITIES = [0.88, 0.78, 0.68, 0.58];

export type UploadedImage = {
  url: string;
  displayUrl?: string;
};

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("নির্বাচিত ছবিটি পড়া যায়নি।"));
    img.src = src;
  });
}

async function compressImage(file: File): Promise<File> {
  // Only available in the browser; anywhere else we return the file untouched
  // and let the size check below decide.
  if (typeof document === "undefined" || typeof URL.createObjectURL !== "function") {
    return file;
  }

  const objectUrl = URL.createObjectURL(file);

  try {
    const img = await loadImage(objectUrl);
    const naturalWidth = img.naturalWidth || img.width;
    const naturalHeight = img.naturalHeight || img.height;

    if (!naturalWidth || !naturalHeight) return file;

    const scale = Math.min(1, MAX_DIMENSION / Math.max(naturalWidth, naturalHeight));
    const width = Math.max(1, Math.round(naturalWidth * scale));
    const height = Math.max(1, Math.round(naturalHeight * scale));

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext("2d");
    if (!ctx) return file;

    // Fill with white so transparent PNG/WebP images do not turn black when
    // re-encoded as JPEG.
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(img, 0, 0, width, height);

    let blob: Blob | null = null;

    for (const quality of JPEG_QUALITIES) {
      blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, "image/jpeg", quality)
      );
      if (blob && blob.size <= MAX_UPLOAD_BYTES) break;
    }

    if (!blob || blob.size > MAX_UPLOAD_BYTES) return file;

    const baseName = file.name.replace(/\.[^.]+$/, "") || "image";
    return new File([blob], `${baseName}.jpg`, {
      type: "image/jpeg",
      lastModified: Date.now(),
    });
  } catch {
    // If the browser cannot decode the file (e.g. an unsupported format),
    // fall back to the original and let the size check handle it.
    return file;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export async function uploadImage(file: File): Promise<UploadedImage> {
  if (!file.type.startsWith("image/")) {
    throw new Error("শুধু ছবির ফাইল আপলোড করা যাবে।");
  }

  const uploadFile = file.size > MAX_UPLOAD_BYTES ? await compressImage(file) : file;

  if (uploadFile.size > MAX_UPLOAD_BYTES) {
    throw new Error(
      `ছবিটি খুব বড়। ${MAX_UPLOAD_LABEL}-এর চেয়ে ছোট একটি ছবি বেছে নিন।`
    );
  }

  const formData = new FormData();
  formData.append("image", uploadFile);

  let response: Response;

  try {
    response = await fetch("/api/upload", {
      method: "POST",
      body: formData,
    });
  } catch {
    throw new Error(
      "ছবি আপলোড করা যায়নি। ইন্টারনেট সংযোগ দেখে আবার চেষ্টা করুন।"
    );
  }

  // The platform in front of the route (e.g. Vercel's 413 response) may reply
  // with plain text, so read the body as text and parse it defensively.
  const raw = await response.text();
  let data: { url?: string; displayUrl?: string; error?: string } | null = null;

  try {
    data = raw ? JSON.parse(raw) : null;
  } catch {
    data = null;
  }

  if (!response.ok) {
    if (data?.error) throw new Error(translateMessage(data.error));

    if (response.status === 413) {
      throw new Error(
        `ছবিটি খুব বড়। ${MAX_UPLOAD_LABEL}-এর চেয়ে ছোট একটি ছবি বেছে নিন।`
      );
    }

    throw new Error("ছবি আপলোড করা যায়নি। আবার চেষ্টা করুন।");
  }

  if (!data?.url) {
    throw new Error("ছবি আপলোড করা যায়নি। আবার চেষ্টা করুন।");
  }

  return { url: data.url, displayUrl: data.displayUrl };
}
