/** Persist server auth cookie after successful local login. */
export async function createServerAuthSession(mobile: string): Promise<void> {
  const response = await fetch("/api/auth/session", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ mobile }),
  })

  if (!response.ok) {
    throw new Error("ایجاد نشست سرور ناموفق بود.")
  }
}

/** Clear server auth cookie on logout. */
export async function clearServerAuthSession(): Promise<void> {
  await fetch("/api/auth/session", { method: "DELETE" })
}
