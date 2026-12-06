import { cn } from "cn"

import { formatToman } from "@/lib/money"

type MoneyAmountTone = "positive" | "negative" | "neutral"

type MoneyAmountProps = {
  /** Absolute amount in Rial (IRR). Sign comes from `tone`. */
  amountRial: number
  tone?: MoneyAmountTone
  className?: string
  showSign?: boolean
}

/** Colored Toman amount for wallet and financial UI. */
export function MoneyAmount({
  amountRial,
  tone = "neutral",
  className,
  showSign = true,
}: MoneyAmountProps) {
  const sign =
    showSign && tone === "positive"
      ? "+"
      : showSign && tone === "negative"
        ? "−"
        : ""

  return (
    <span
      className={cn(
        "font-medium tabular-nums",
        tone === "positive" && "text-success",
        tone === "negative" && "text-destructive",
        tone === "neutral" && "text-foreground",
        className
      )}
    >
      <span dir="ltr" className="inline-block">
        {sign}
        {formatToman(Math.abs(amountRial))}
      </span>{" "}
      تومان
    </span>
  )
}
