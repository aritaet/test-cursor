import { createHmac, timingSafeEqual } from "node:crypto"
import { cookies } from "next/headers"

export const AUTH_COOKIE_NAME = "app.auth.cookie"

const COOKIE_MAX_AGE_SECONDS = 60 * 60 * 24 * 30

type SessionPayload = {
  mobile: string
  issuedAt: string
}

/** Resolve HMAC secret for signing session cookies. */
function getSessionSecret() {
  return process.env.AUTH_SESSION_SECRET || "dev-avatar-session-secret"
}

/** Encode payload into a signed cookie value. */
export function signSessionPayload(payload: SessionPayload): string {
  const body = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url")
  const signature = createHmac("sha256", getSessionSecret())
    .update(body)
    .digest("base64url")
  return `${body}.${signature}`
}

/** Verify and decode a signed session cookie value. */
export function verifySessionCookieValue(
  value: string | undefined | null
): SessionPayload | null {
  if (!value) return null

  const [body, signature] = value.split(".")
  if (!body || !signature) return null

  const expected = createHmac("sha256", getSessionSecret())
    .update(body)
    .digest("base64url")

  try {
    const left = Buffer.from(signature)
    const right = Buffer.from(expected)
    if (left.length !== right.length || !timingSafeEqual(left, right)) {
      return null
    }
  } catch {
    return null
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(body, "base64url").toString("utf8")
    ) as Partial<SessionPayload>
    if (!parsed.mobile || !parsed.issuedAt) return null
    return {
      mobile: parsed.mobile,
      issuedAt: parsed.issuedAt,
    }
  } catch {
    return null
  }
}

/** Build Set-Cookie options for the auth session. */
export function getAuthCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: COOKIE_MAX_AGE_SECONDS,
  }
}

/** Read authenticated mobile from the request cookie store. */
export async function getAuthenticatedMobile(): Promise<string | null> {
  const cookieStore = await cookies()
  const raw = cookieStore.get(AUTH_COOKIE_NAME)?.value
  return verifySessionCookieValue(raw)?.mobile ?? null
}
