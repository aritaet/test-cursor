import { normalizeIranMobile } from "@/lib/phone"

type RequestOtpResult = {
  ok: true
  mobile: string
  expiresInSeconds: number
}

type VerifyOtpResult = {
  ok: true
}

/** Simulate OTP send — replace with real API later. */
export async function requestLoginOtp(mobile: string): Promise<RequestOtpResult> {
  const normalized = normalizeIranMobile(mobile)
  await delay(700)
  return {
    ok: true,
    mobile: normalized,
    expiresInSeconds: 120,
  }
}

/** Simulate OTP verify — replace with real API later. */
export async function verifyLoginOtp(options: {
  mobile: string
  code: string
}): Promise<VerifyOtpResult> {
  await delay(700)
  const code = options.code.trim()
  if (code.length !== 5) {
    throw new Error("کد تأیید باید ۵ رقم باشد.")
  }
  return { ok: true }
}

function delay(ms: number) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms)
  })
}
