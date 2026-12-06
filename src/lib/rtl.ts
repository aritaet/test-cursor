import type { LucideIcon } from "lucide-react"
import {
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
} from "lucide-react"

type DirectionalIconKind = "arrow" | "chevron" | "caret"

const ICON_MAP: Record<
  DirectionalIconKind,
  { start: LucideIcon; end: LucideIcon }
> = {
  arrow: { start: ArrowRight, end: ArrowLeft },
  chevron: { start: ChevronRight, end: ChevronLeft },
  caret: { start: ChevronRight, end: ChevronLeft },
}

/**
 * Returns the directional icon for RTL-first UIs.
 * In RTL, "start" points right and "end" points left.
 */
export function getRTLIcon(
  kind: DirectionalIconKind,
  edge: "start" | "end" = "start"
): LucideIcon {
  return ICON_MAP[kind][edge]
}

/** Class that flips directional icons under `dir="rtl"`. */
export const RTL_ICON_FLIP = "rtl:rotate-180"
