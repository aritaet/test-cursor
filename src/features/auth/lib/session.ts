export type AuthSession = {
  mobile: string
  loggedInAt: string
}

const SESSION_KEY = "app.auth.session"

/** Read persisted auth session from localStorage. */
export function getAuthSession(): AuthSession | null {
  if (typeof window === "undefined") return null

  try {
    const raw = window.localStorage.getItem(SESSION_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as Partial<AuthSession>
    if (!parsed.mobile || !parsed.loggedInAt) return null
    return {
      mobile: parsed.mobile,
      loggedInAt: parsed.loggedInAt,
    }
  } catch {
    return null
  }
}

/** Persist auth session after successful login. */
export function setAuthSession(mobile: string): AuthSession {
  const session: AuthSession = {
    mobile,
    loggedInAt: new Date().toISOString(),
  }
  window.localStorage.setItem(SESSION_KEY, JSON.stringify(session))
  return session
}

/** Clear auth session on logout. */
export function clearAuthSession() {
  window.localStorage.removeItem(SESSION_KEY)
}
