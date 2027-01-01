import { NextResponse } from "next/server";

// Keep this under the 4.5 MB request body limit enforced by Vercel Functions;
// anything larger is rejected by the platform before reaching this handler.
const MAX_FILE_SIZE = 4 * 1024 * 1024;

type ImgbbResult = {
  success?: boolean;
  data?: { url?: string; display_url?: string };
  error?: { message?: string };
};

function getImgbbApiKey() {
  const raw = process.env.IMGBB_API_KEY;
  if (!raw) return "";
  // Tolerate copy-paste issues in env settings (spaces, newlines, quotes).
  return raw.trim().replace(/^["']|["']$/g, "").trim();
}

function isInvalidKeyError(message: string) {
  return /invalid api.*key|invalid.*key/i.test(message);
}

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const image = formData.get("image");

    if (!(image instanceof File) || image.size === 0) {
      return NextResponse.json(
        { error: "Please choose an image to upload." },
        { status: 400 }
      );
    }

    if (!image.type.startsWith("image/")) {
      return NextResponse.json(
        { error: "Only image files are allowed." },
        { status: 400 }
      );
    }

    if (image.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { error: "Image must be smaller than 4 MB." },
        { status: 400 }
      );
    }

    const apiKey = getImgbbApiKey();

    if (!apiKey) {
      return NextResponse.json(
        { error: "ImgBB API key is not configured." },
        { status: 500 }
      );
    }

    const imgbbFormData = new FormData();
    imgbbFormData.append("image", image);

    const response = await fetch(
      `https://api.imgbb.com/1/upload?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        body: imgbbFormData,
      }
    );

    const rawBody = await response.text();
    let result: ImgbbResult | null = null;

    try {
      result = rawBody ? (JSON.parse(rawBody) as ImgbbResult) : null;
    } catch {
      result = null;
    }

    if (!response.ok || !result?.success || !result.data?.url) {
      const message = result?.error?.message || "ImgBB upload failed.";

      console.error(
        `[upload] ImgBB upload failed (status ${response.status}): ${message}`
      );

      if (isInvalidKeyError(message)) {
        return NextResponse.json(
          {
            error:
              "Image upload is unavailable because the ImgBB API key is invalid. Please contact the site admin.",
          },
          { status: 502 }
        );
      }

      return NextResponse.json({ error: message }, { status: 502 });
    }

    return NextResponse.json({
      url: result.data.url,
      displayUrl: result.data.display_url,
    });
  } catch (error) {
    console.error("[upload] Unexpected upload error:", error);
    return NextResponse.json(
      { error: "Something went wrong while uploading the image." },
      { status: 500 }
    );
  }
}
