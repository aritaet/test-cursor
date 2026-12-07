import { MAX_INPUT_BYTES } from "@/lib/avatar/constants"

export const AVATAR_FILE_ACCEPT =
  ".jpg,.jpeg,.png,.webp,.heic,.heif,image/jpeg,image/png,image/webp,image/heic,image/heif"

const ALLOWED_EXTENSIONS = new Set([
  "jpg",
  "jpeg",
  "png",
  "webp",
  "heic",
  "heif",
])

const ALLOWED_MIME = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/heic",
  "image/heif",
])

/** Read lowercase extension from a file name. */
export function getFileExtension(fileName: string) {
  const parts = fileName.toLowerCase().split(".")
  return parts.length > 1 ? parts.at(-1) || "" : ""
}

/** Whether the file looks like HEIC/HEIF by MIME or extension. */
export function isHeicLikeFile(file: File) {
  const mime = file.type.toLowerCase()
  const extension = getFileExtension(file.name)
  return (
    mime === "image/heic" ||
    mime === "image/heif" ||
    extension === "heic" ||
    extension === "heif"
  )
}

/** Validate selected avatar file before crop/upload. */
export function validateSelectedAvatarFile(file: File): string | null {
  if (file.size > MAX_INPUT_BYTES) {
    return "حجم تصویر نباید بیشتر از ۵ مگابایت باشد."
  }

  const extension = getFileExtension(file.name)
  const mime = file.type.toLowerCase()
  const mimeOk = !mime || ALLOWED_MIME.has(mime) || mime === "image/*"
  const extensionOk = !extension || ALLOWED_EXTENSIONS.has(extension)

  if (!mimeOk && !extensionOk) {
    return "فرمت تصویر پشتیبانی نمی‌شود. فرمت‌های مجاز: JPEG، PNG، WebP، HEIC و HEIF."
  }

  if (mime && mime.startsWith("image/") && !ALLOWED_MIME.has(mime) && !isHeicLikeFile(file)) {
    return "فرمت تصویر پشتیبانی نمی‌شود. فرمت‌های مجاز: JPEG، PNG، WebP، HEIC و HEIF."
  }

  if (!mime && !extensionOk) {
    return "فرمت تصویر پشتیبانی نمی‌شود."
  }

  return null
}
