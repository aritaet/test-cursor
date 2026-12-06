import { Button } from "@/components/ui/button"
import { getRTLIcon } from "@/lib/rtl"

const StartArrowIcon = getRTLIcon("arrow", "start")

type SiteHeaderProps = {
  title?: string
}

/** Simple site header demonstrating RTL navigation affordances. */
export function SiteHeader({ title = "استارتر فرانت‌اند" }: SiteHeaderProps) {
  return (
    <header className="border-b bg-background">
      <div className="mx-auto flex h-14 w-full max-w-5xl items-center justify-between gap-4 px-4">
        <div className="flex items-center gap-2">
          <span className="font-heading text-base font-semibold tracking-tight">
            {title}
          </span>
          <span className="text-xs text-muted-foreground">RTL + shadcn</span>
        </div>
        <nav className="flex items-center gap-2">
          <Button variant="ghost" size="sm">
            مستندات
          </Button>
          <Button size="sm">
            شروع کنید
            <StartArrowIcon data-icon="inline-end" className="rtl:rotate-180" />
          </Button>
        </nav>
      </div>
    </header>
  )
}
