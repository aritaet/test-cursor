import type { ReactNode } from "react"

import { SiteHeader } from "@/components/organisms/site-header"

type PageShellProps = {
  children: ReactNode
  title?: string
}

/** Page layout without feature-specific business logic. */
export function PageShell({ children, title }: PageShellProps) {
  return (
    <div className="flex min-h-full flex-1 flex-col bg-background">
      <SiteHeader title={title} />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8">
        {children}
      </main>
    </div>
  )
}
