import convert from "heic-convert"
import sharp, { type Metadata } from "sharp"

import {
  MAX_DIMENSION,
  MAX_OUTPUT_BYTES,
  MAX_PIXELS,
  MIN_DIMENSION,
  OUTPUT_SIZE,
  type AllowedMimeType,
} from "@/lib/avatar/constants"
import { AvatarValidationError } from "@/lib/avatar/validate"

/** Decode HEIC/HEIF into a JPEG buffer for sharp. */
async function decodeHeic(buffer: Buffer): Promise<Buffer> {
  try {
    const output = await convert({
      buffer,
      format: "JPEG",
      quality: 0.92,
    })
    return Buffer.from(output)
  } catch {
    throw new AvatarValidationError(
      "پردازش تصویر HEIC/HEIF ناموفق بود. فایل ممکن است خراب یا پشتیبانی‌نشده باشد.",
      422
    )
  }
}

/** Encode WebP with quality/size fallback until under the byte budget. */
async function encodeOptimizedWebp(sourceBuffer: Buffer): Promise<Buffer> {
  const qualities = [85, 80, 75, 70, 65, 60, 55, 50, 45, 40]
  let currentSize = OUTPUT_SIZE
  let lastBuffer: Buffer | null = null

  while (currentSize >= 256) {
    for (const quality of qualities) {
      const buffer = await sharp(sourceBuffer, {
        failOn: "error",
        limitInputPixels: MAX_PIXELS,
      })
        .rotate()
        .resize(currentSize, currentSize, {
          fit: "cover",
          position: "centre",
        })
        .webp({ quality, effort: 4 })
        .toBuffer()

      lastBuffer = buffer
      if (buffer.byteLength <= MAX_OUTPUT_BYTES) {
        return buffer
      }
    }

    currentSize = Math.floor(currentSize * 0.85)
  }

  if (lastBuffer && lastBuffer.byteLength <= MAX_OUTPUT_BYTES) {
    return lastBuffer
  }

  throw new AvatarValidationError(
    "پس از بهینه‌سازی، حجم تصویر همچنان بیشتر از ۲۰۰ کیلوبایت است.",
    422
  )
}

/** Re-decode, strip metadata, and produce a square WebP avatar. */
export async function processAvatarImage(options: {
  buffer: Buffer
  mime: AllowedMimeType
}): Promise<Buffer> {
  const sourceBuffer =
    options.mime === "image/heic" || options.mime === "image/heif"
      ? await decodeHeic(options.buffer)
      : options.buffer

  let metadata: Metadata
  try {
    metadata = await sharp(sourceBuffer, {
      failOn: "error",
      limitInputPixels: MAX_PIXELS,
    })
      .rotate()
      .metadata()
  } catch {
    throw new AvatarValidationError("خواندن تصویر ناموفق بود.", 422)
  }

  const width = metadata.width ?? 0
  const height = metadata.height ?? 0

  if (width < MIN_DIMENSION || height < MIN_DIMENSION) {
    throw new AvatarValidationError("ابعاد تصویر خیلی کوچک است.")
  }

  if (width > MAX_DIMENSION || height > MAX_DIMENSION) {
    throw new AvatarValidationError("ابعاد تصویر غیرعادی و بیش از حد بزرگ است.")
  }

  if (width * height > MAX_PIXELS) {
    throw new AvatarValidationError(
      "تعداد پیکسل‌های تصویر بیش از حد مجاز است.",
      422
    )
  }

  return encodeOptimizedWebp(sourceBuffer)
}
