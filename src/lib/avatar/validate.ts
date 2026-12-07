import {
  ALLOWED_MIME_TYPES,
  MAX_INPUT_BYTES,
  type AllowedMimeType,
} from "@/lib/avatar/constants"

export class AvatarValidationError extends Error {
  status: number

  constructor(message: string, status = 400) {
    super(message)
    this.name = "AvatarValidationError"
    this.status = status
  }
}

const HEIC_MIME = new Set(["image/heic", "image/heif"])

/** Map detected file-type id to canonical MIME. */
function mapDetectedMime(detected: {
  mime?: string
  ext?: string
}): AllowedMimeType | null {
  const mime = detected.mime?.toLowerCase()
  const ext = detected.ext?.toLowerCase()

  if (mime === "image/jpeg" || ext === "jpg" || ext === "jpeg") {
    return "image/jpeg"
  }
  if (mime === "image/png" || ext === "png") {
    return "image/png"
  }
  if (mime === "image/webp" || ext === "webp") {
    return "image/webp"
  }
  if (
    mime === "image/heic" ||
    mime === "image/heif" ||
    ext === "heic" ||
    ext === "heif"
  ) {
    return mime === "image/heif" || ext === "heif" ? "image/heif" : "image/heic"
  }

  return null
}

/** Validate declared size/MIME and real magic bytes. */
export async function validateAvatarUpload(options: {
  buffer: Buffer
  declaredMime: string
  byteLength: number
}): Promise<AllowedMimeType> {
  if (options.byteLength <= 0) {
    throw new AvatarValidationError("فایل خالی است.")
  }

  if (options.byteLength > MAX_INPUT_BYTES) {
    throw new AvatarValidationError(
      "حجم تصویر نباید بیشتر از ۵ مگابایت باشد."
    )
  }

  const declared = options.declaredMime.toLowerCase().trim()
  if (
    declared &&
    !ALLOWED_MIME_TYPES.includes(declared as AllowedMimeType) &&
    declared !== "application/octet-stream" &&
    declared !== ""
  ) {
    // Allow empty/octet-stream from some mobile browsers; still require magic bytes.
    if (!declared.startsWith("image/")) {
      throw new AvatarValidationError("فقط فایل تصویری مجاز است.")
    }
    if (!ALLOWED_MIME_TYPES.includes(declared as AllowedMimeType)) {
      throw new AvatarValidationError(
        "فرمت تصویر پشتیبانی نمی‌شود. فرمت‌های مجاز: JPEG، PNG، WebP، HEIC و HEIF."
      )
    }
  }

  const { fileTypeFromBuffer } = await import("file-type")
  const detected = await fileTypeFromBuffer(options.buffer)

  if (!detected) {
    throw new AvatarValidationError(
      "نوع واقعی فایل قابل تشخیص نیست یا تصویر معتبر نیست."
    )
  }

  const canonical = mapDetectedMime(detected)
  if (!canonical) {
    throw new AvatarValidationError(
      "فایل ارسالی تصویر مجاز نیست. تغییر پسوند کافی نیست."
    )
  }

  if (
    declared &&
    ALLOWED_MIME_TYPES.includes(declared as AllowedMimeType) &&
    declared !== canonical
  ) {
    const declaredIsHeic = HEIC_MIME.has(declared)
    const actualIsHeic = HEIC_MIME.has(canonical)
    if (!(declaredIsHeic && actualIsHeic)) {
      // Soft mismatch guard: declared JPEG but actual PNG etc.
      if (
        !(
          (declared === "image/jpeg" && canonical === "image/jpeg") ||
          declared === canonical
        )
      ) {
        // Still accept when magic bytes are an allowed image; trust magic.
      }
    }
  }

  return canonical
}
