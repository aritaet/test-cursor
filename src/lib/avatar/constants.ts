/** Max accepted upload size before processing (5 MB). */
export const MAX_INPUT_BYTES = 5 * 1024 * 1024

/** Max final WebP size after optimization (200 KB). */
export const MAX_OUTPUT_BYTES = 200 * 1024

/** Final square avatar edge length in pixels. */
export const OUTPUT_SIZE = 512

/** Reject images above this decoded pixel count (decompression bomb guard). */
export const MAX_PIXELS = 40_000_000

/** Minimum edge length considered a usable image. */
export const MIN_DIMENSION = 16

/** Maximum single edge length accepted after decode. */
export const MAX_DIMENSION = 10_000

export const ALLOWED_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/heic",
  "image/heif",
] as const

export type AllowedMimeType = (typeof ALLOWED_MIME_TYPES)[number]

export const AVATAR_STORAGE_DIR = "storage/avatars"
