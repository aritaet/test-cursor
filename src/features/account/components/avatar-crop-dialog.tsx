"use client"

import { useCallback, useState } from "react"
import Cropper, { type Area } from "react-easy-crop"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import type { CropAreaPixels } from "@/features/account/lib/avatar/optimize"

type AvatarCropDialogProps = {
  open: boolean
  imageSrc: string | null
  busy?: boolean
  onOpenChange: (open: boolean) => void
  onCancel: () => void
  onConfirm: (crop: CropAreaPixels) => void
  onPickAnother: () => void
}

/** Square crop dialog with pan/zoom for avatar images. */
export function AvatarCropDialog({
  open,
  imageSrc,
  busy = false,
  onOpenChange,
  onCancel,
  onConfirm,
  onPickAnother,
}: AvatarCropDialogProps) {
  const [crop, setCrop] = useState({ x: 0, y: 0 })
  const [zoom, setZoom] = useState(1)
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area | null>(null)

  const handleCropComplete = useCallback((_area: Area, pixels: Area) => {
    setCroppedAreaPixels(pixels)
  }, [])

  function handleConfirm() {
    if (!croppedAreaPixels || busy) return
    onConfirm({
      x: croppedAreaPixels.x,
      y: croppedAreaPixels.y,
      width: croppedAreaPixels.width,
      height: croppedAreaPixels.height,
    })
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (busy) return
        onOpenChange(next)
        if (!next) onCancel()
      }}
    >
      <DialogContent className="sm:max-w-lg" dir="rtl">
        <DialogHeader>
          <DialogTitle>برش آواتار</DialogTitle>
          <DialogDescription>
            محدوده مربعی را تنظیم کنید، بزرگ‌نمایی را تغییر دهید و سپس تأیید کنید.
          </DialogDescription>
        </DialogHeader>

        <div className="relative h-72 w-full overflow-hidden rounded-xl bg-muted sm:h-80">
          {imageSrc ? (
            <Cropper
              image={imageSrc}
              crop={crop}
              zoom={zoom}
              aspect={1}
              cropShape="rect"
              showGrid={false}
              onCropChange={setCrop}
              onZoomChange={setZoom}
              onCropComplete={handleCropComplete}
            />
          ) : null}
        </div>

        <div className="flex flex-col gap-2">
          <label className="text-sm text-muted-foreground" htmlFor="avatar-zoom">
            بزرگ‌نمایی
          </label>
          <input
            id="avatar-zoom"
            type="range"
            min={1}
            max={3}
            step={0.05}
            value={zoom}
            disabled={busy}
            className="h-11 w-full accent-foreground"
            onChange={(event) => setZoom(Number(event.target.value))}
          />
        </div>

        <DialogFooter className="gap-2 sm:gap-2">
          <Button
            type="button"
            variant="outline"
            className="h-11 w-full sm:w-auto"
            disabled={busy}
            onClick={onPickAnother}
          >
            انتخاب تصویر دیگر
          </Button>
          <Button
            type="button"
            variant="outline"
            className="h-11 w-full sm:w-auto"
            disabled={busy}
            onClick={onCancel}
          >
            لغو
          </Button>
          <Button
            type="button"
            className="h-11 w-full sm:w-auto"
            disabled={busy || !croppedAreaPixels}
            onClick={handleConfirm}
          >
            {busy ? "در حال پردازش..." : "تأیید و آپلود"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
