"use client"

import type { ReactNode } from "react"

import { DirectionProvider } from "@/components/ui/direction"
import { TooltipProvider } from "@/components/ui/tooltip"

type AppProvidersProps = {
  children: ReactNode
  direction?: "rtl" | "ltr"
}

/** App-wide providers for direction and tooltips. */
export function AppProviders({
  children,
  direction = "rtl",
}: AppProvidersProps) {
  return (
    <DirectionProvider direction={direction}>
      <TooltipProvider delay={200}>{children}</TooltipProvider>
    </DirectionProvider>
  )
}
