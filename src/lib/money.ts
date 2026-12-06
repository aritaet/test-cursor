/** Convert Rial amount to Toman for display. */
export function rialToToman(rial: number): number {
  return Math.trunc(rial / 10)
}

/** Convert Toman input to Rial for storage. */
export function tomanToRial(toman: number): number {
  return Math.trunc(toman) * 10
}

/** Format Toman with Persian digits and separators. */
export function formatToman(rial: number): string {
  return new Intl.NumberFormat("fa-IR").format(rialToToman(rial))
}
