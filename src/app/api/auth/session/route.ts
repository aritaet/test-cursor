import { NextResponse } from "next/server"

import {
  AUTH_COOKIE_NAME,
  getAuthCookieOptions,
  signSessionPayload,
} from "@/features/auth/lib/session-cookie"
import { isValidIranMobile, normalizeIranMobile } from "@/lib/phone"

type SessionBody = {
  mobile?: string
}

/** Create httpOnly auth cookie after client login. */
export async function POST(request: Request) {
  let body: SessionBody

  try {
    body = (await request.json()) as SessionBody
  } catch {
    return NextResponse.json(
      { error: "بدنه درخواست نامعتبر است." },
      { status: 400 }
    )
  }

  const rawMobile = typeof body.mobile === "string" ? body.mobile : ""
  if (!isValidIranMobile(rawMobile)) {
    return NextResponse.json(
      { error: "شماره موبایل معتبر نیست." },
      { status: 400 }
    )
  }

  const mobile = normalizeIranMobile(rawMobile)
  const value = signSessionPayload({
    mobile,
    issuedAt: new Date().toISOString(),
  })

  const response = NextResponse.json({ ok: true, mobile })
  response.cookies.set(AUTH_COOKIE_NAME, value, getAuthCookieOptions())
  return response
}

/** Clear httpOnly auth cookie on logout. */
export async function DELETE() {
  const response = NextResponse.json({ ok: true })
  response.cookies.set(AUTH_COOKIE_NAME, "", {
    ...getAuthCookieOptions(),
    maxAge: 0,
  })
  return response
}
