import { digitsOnly } from "@/lib/phone"

/** Keep only card digits, max 16. */
export function normalizeCardNumber(value: string): string {
  return digitsOnly(value).slice(0, 16)
}

/** Format card as XXXX XXXX XXXX XXXX. */
export function formatCardNumberDisplay(value: string): string {
  const digits = normalizeCardNumber(value)
  return digits.replace(/(\d{4})(?=\d)/g, "$1 ").trim()
}

/** Validate 16-digit Iranian-style card number. */
export function isValidCardNumber(value: string): boolean {
  return /^\d{16}$/.test(normalizeCardNumber(value))
}
