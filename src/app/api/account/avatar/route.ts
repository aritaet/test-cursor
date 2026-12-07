import { NextResponse } from "next/server"

import { getAuthenticatedMobile } from "@/features/auth/lib/session-cookie"
import { MAX_INPUT_BYTES } from "@/lib/avatar/constants"
import { processAvatarImage } from "@/lib/avatar/process"
import {
  removeAvatarForUser,
  saveAvatarForUser,
} from "@/lib/avatar/storage"
import {
  AvatarValidationError,
  validateAvatarUpload,
} from "@/lib/avatar/validate"

/** Upload and process the authenticated user's avatar. */
export async function POST(request: Request) {
  const mobile = await getAuthenticatedMobile()
  if (!mobile) {
    return NextResponse.json(
      { error: "برای تغییر آواتار باید وارد شوید." },
      { status: 401 }
    )
  }

  let formData: FormData
  try {
    formData = await request.formData()
  } catch {
    return NextResponse.json(
      { error: "بدنه درخواست نامعتبر است." },
      { status: 400 }
    )
  }

  const file = formData.get("file")
  if (!(file instanceof File)) {
    return NextResponse.json(
      { error: "فایل تصویر ارسال نشده است." },
      { status: 400 }
    )
  }

  if (file.size > MAX_INPUT_BYTES) {
    return NextResponse.json(
      { error: "حجم تصویر نباید بیشتر از ۵ مگابایت باشد." },
      { status: 400 }
    )
  }

  try {
    const buffer = Buffer.from(await file.arrayBuffer())
    const mime = await validateAvatarUpload({
      buffer,
      declaredMime: file.type || "",
      byteLength: buffer.byteLength,
    })
    const processed = await processAvatarImage({ buffer, mime })
    const saved = await saveAvatarForUser({ mobile, buffer: processed })

    return NextResponse.json({
      avatarUrl: saved.avatarUrl,
      bytes: processed.byteLength,
    })
  } catch (error) {
    if (error instanceof AvatarValidationError) {
      return NextResponse.json(
        { error: error.message },
        { status: error.status }
      )
    }

    console.error("avatar upload failed", error)
    return NextResponse.json(
      { error: "پردازش یا ذخیره آواتار ناموفق بود." },
      { status: 500 }
    )
  }
}

/** Delete the authenticated user's avatar. */
export async function DELETE() {
  const mobile = await getAuthenticatedMobile()
  if (!mobile) {
    return NextResponse.json(
      { error: "برای حذف آواتار باید وارد شوید." },
      { status: 401 }
    )
  }

  try {
    await removeAvatarForUser(mobile)
    return NextResponse.json({ ok: true, avatarUrl: null })
  } catch (error) {
    console.error("avatar delete failed", error)
    return NextResponse.json(
      { error: "حذف آواتار ناموفق بود." },
      { status: 500 }
    )
  }
}
