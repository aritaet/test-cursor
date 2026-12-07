import { MAX_OUTPUT_BYTES, OUTPUT_SIZE } from "@/lib/avatar/constants"

export type CropAreaPixels = {
  x: number
  y: number
  width: number
  height: number
}

/** Load an image element from a blob/file URL. */
function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error("بارگذاری تصویر برای کراپ ناموفق بود."))
    image.src = src
  })
}

/** Draw the cropped region into a square canvas. */
async function drawCroppedCanvas(
  imageSrc: string,
  crop: CropAreaPixels,
  size: number
): Promise<HTMLCanvasElement> {
  const image = await loadImage(imageSrc)
  const canvas = document.createElement("canvas")
  canvas.width = size
  canvas.height = size
  const context = canvas.getContext("2d")
  if (!context) {
    throw new Error("مرورگر از پردازش تصویر پشتیبانی نمی‌کند.")
  }

  context.drawImage(
    image,
    crop.x,
    crop.y,
    crop.width,
    crop.height,
    0,
    0,
    size,
    size
  )

  return canvas
}

/** Encode canvas to WebP blob at a given quality. */
function canvasToWebp(
  canvas: HTMLCanvasElement,
  quality: number
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error("تبدیل تصویر به WebP ناموفق بود."))
          return
        }
        resolve(blob)
      },
      "image/webp",
      quality
    )
  })
}

/** Crop and optimize avatar client-side before upload. */
export async function optimizeCroppedAvatar(options: {
  imageSrc: string
  crop: CropAreaPixels
}): Promise<File> {
  const qualities = [0.85, 0.8, 0.75, 0.7, 0.65, 0.6, 0.55, 0.5, 0.45, 0.4]
  let size = OUTPUT_SIZE
  let lastBlob: Blob | null = null

  while (size >= 256) {
    const canvas = await drawCroppedCanvas(options.imageSrc, options.crop, size)

    for (const quality of qualities) {
      const blob = await canvasToWebp(canvas, quality)
      lastBlob = blob
      if (blob.size <= MAX_OUTPUT_BYTES) {
        return new File([blob], "avatar.webp", {
          type: "image/webp",
          lastModified: Date.now(),
        })
      }
    }

    size = Math.floor(size * 0.85)
  }

  if (lastBlob) {
    return new File([lastBlob], "avatar.webp", {
      type: "image/webp",
      lastModified: Date.now(),
    })
  }

  throw new Error("بهینه‌سازی تصویر ناموفق بود.")
}
