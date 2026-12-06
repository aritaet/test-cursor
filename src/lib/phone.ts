/** Digits only from a Persian/English phone string. */
export function digitsOnly(value: string): string {
  return value
    .replace(/[۰-۹]/g, (digit) => String(digit.charCodeAt(0) - 1728))
    .replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - 1632))
    .replace(/\D/g, "")
}

/** Normalize Iranian mobile to 09xxxxxxxxx. */
export function normalizeIranMobile(value: string): string {
  let digits = digitsOnly(value)

  if (!digits) return ""

  // Strip country code (+98 / 98) before local formatting.
  if (digits.startsWith("98")) {
    digits = digits.slice(2)
  }

  // If the first typed digit is not 0, prepend it (e.g. 912 → 0912).
  if (digits && !digits.startsWith("0")) {
    digits = `0${digits}`
  }

  return digits.slice(0, 11)
}

/** Format mobile as 0912 504 36 59 (4-3-2-2). */
export function formatIranMobileDisplay(value: string): string {
  const digits = normalizeIranMobile(value)
  if (!digits) return ""

  const parts = [
    digits.slice(0, 4),
    digits.slice(4, 7),
    digits.slice(7, 9),
    digits.slice(9, 11),
  ].filter(Boolean)

  return parts.join(" ")
}

/** Validate Iranian mobile format 09xxxxxxxxx. */
export function isValidIranMobile(value: string): boolean {
  return /^09\d{9}$/.test(normalizeIranMobile(value))
}

/** Mask mobile for display, e.g. 0912 *** ** 59. */
export function maskMobile(value: string): string {
  const digits = normalizeIranMobile(value)
  if (digits.length !== 11) return formatIranMobileDisplay(value)

  return `${digits.slice(0, 4)} *** ** ${digits.slice(9, 11)}`
}
