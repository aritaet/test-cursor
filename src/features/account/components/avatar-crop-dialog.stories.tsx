import { useMemo, useState } from "react"
import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import { Button } from "@/components/ui/button"
import { AvatarCropDialog } from "@/features/account/components/avatar-crop-dialog"

const meta = {
  title: "Features/AvatarCropDialog",
  component: AvatarCropDialog,
  parameters: {
    layout: "centered",
  },
  args: {
    open: true,
    imageSrc: null,
    busy: false,
    onOpenChange: () => undefined,
    onCancel: () => undefined,
    onConfirm: () => undefined,
    onPickAnother: () => undefined,
  },
} satisfies Meta<typeof AvatarCropDialog>

export default meta
type Story = StoryObj<typeof meta>

/** Interactive Persian RTL crop dialog with a sample image. */
export const Default: Story = {
  render: function AvatarCropDialogStory() {
    const [open, setOpen] = useState(true)
    const [message, setMessage] = useState("دیالوگ برش آماده است.")
    const imageSrc = useMemo(
      () =>
        "data:image/svg+xml;utf8," +
        encodeURIComponent(`
          <svg xmlns="http://www.w3.org/2000/svg" width="640" height="640">
            <defs>
              <linearGradient id="g" x1="0" x2="1" y1="0" y2="1">
                <stop offset="0%" stop-color="#0f766e"/>
                <stop offset="100%" stop-color="#115e59"/>
              </linearGradient>
            </defs>
            <rect width="640" height="640" fill="url(#g)"/>
            <circle cx="320" cy="250" r="90" fill="#ccfbf1"/>
            <rect x="170" y="360" width="300" height="160" rx="80" fill="#99f6e4"/>
            <text x="320" y="600" text-anchor="middle" fill="#ecfdf5" font-size="28" font-family="Tahoma">نمونه آواتار</text>
          </svg>
        `),
      []
    )

    return (
      <div className="flex w-[22rem] flex-col items-center gap-4 p-4" dir="rtl">
        <Button type="button" className="h-11" onClick={() => setOpen(true)}>
          باز کردن برش آواتار
        </Button>
        <p className="text-sm text-muted-foreground" role="status">
          {message}
        </p>
        <AvatarCropDialog
          open={open}
          imageSrc={imageSrc}
          onOpenChange={setOpen}
          onCancel={() => {
            setOpen(false)
            setMessage("برش لغو شد.")
          }}
          onConfirm={(crop) => {
            setOpen(false)
            setMessage(
              `برش تأیید شد: ${Math.round(crop.width)}×${Math.round(crop.height)}`
            )
          }}
          onPickAnother={() => {
            setMessage("می‌توانید تصویر دیگری انتخاب کنید.")
          }}
        />
      </div>
    )
  },
}
