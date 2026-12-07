import { isHeicLikeFile } from "@/features/account/lib/avatar/accept-file"

/** Detect whether the browser can decode HEIC/HEIF for preview. */
async function browserSupportsHeic(): Promise<boolean> {
  if (typeof createImageBitmap !== "function") return false

  // Tiny invalid probe is unreliable; rely on MIME capability when available.
  const canvas = document.createElement("canvas")
  canvas.width = 1
  canvas.height = 1
  try {
    return canvas.toDataURL("image/heic").startsWith("data:image/heic")
  } catch {
    return false
  }
}

/** Convert HEIC/HEIF to a JPEG File when the browser cannot display it. */
export async function ensureDisplayableImage(file: File): Promise<File> {
  if (!isHeicLikeFile(file)) {
    return file
  }

  if (await browserSupportsHeic()) {
    return file
  }

  const heic2any = (await import("heic2any")).default
  const result = await heic2any({
    blob: file,
    toType: "image/jpeg",
    quality: 0.92,
  })

  const blob = Array.isArray(result) ? result[0] : result
  if (!(blob instanceof Blob)) {
    throw new Error("تبدیل تصویر HEIC/HEIF ناموفق بود.")
  }

  const baseName = file.name.replace(/\.(heic|heif)$/i, "") || "avatar"
  return new File([blob], `${baseName}.jpg`, {
    type: "image/jpeg",
    lastModified: Date.now(),
  })
}
