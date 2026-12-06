"use client"

import { useState, useTransition, type FormEvent } from "react"

import { MoneyAmount } from "@/components/atoms/money-amount"
import { InputWithSuffix } from "@/components/molecules/input-with-suffix"
import { TextInputField } from "@/components/molecules/form-field"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Separator } from "@/components/ui/separator"
import {
  depositWallet,
  withdrawWallet,
} from "@/features/account/lib/account-api"
import type { WalletState } from "@/features/account/lib/types"
import {
  formatCardNumberDisplay,
  isValidCardNumber,
  normalizeCardNumber,
} from "@/lib/card"
import { formatRelativeTehran, formatTehranJalali } from "@/lib/date"

type WalletSectionProps = {
  mobile: string
  wallet: WalletState
  onWalletChange: (wallet: WalletState) => void
}

/** Wallet balance, deposit/withdraw modals, and transactions. */
export function WalletSection({
  mobile,
  wallet,
  onWalletChange,
}: WalletSectionProps) {
  const [depositOpen, setDepositOpen] = useState(false)
  const [withdrawOpen, setWithdrawOpen] = useState(false)
  const [depositAmount, setDepositAmount] = useState("")
  const [withdrawAmount, setWithdrawAmount] = useState("")
  const [cardNumber, setCardNumber] = useState("")
  const [depositError, setDepositError] = useState<string | undefined>()
  const [withdrawError, setWithdrawError] = useState<string | undefined>()
  const [isPending, startTransition] = useTransition()

  function resetDepositForm() {
    setDepositAmount("")
    setDepositError(undefined)
  }

  function resetWithdrawForm() {
    setWithdrawAmount("")
    setCardNumber("")
    setWithdrawError(undefined)
  }

  function handleDepositSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isPending) return

    setDepositError(undefined)
    const amount = Number(depositAmount.replace(/[^\d]/g, ""))
    if (!Number.isFinite(amount) || amount <= 0) {
      setDepositError("مبلغ تومان معتبر وارد کنید.")
      return
    }

    startTransition(async () => {
      try {
        const next = await depositWallet({ mobile, amountToman: amount })
        onWalletChange(next.wallet)
        resetDepositForm()
        setDepositOpen(false)
      } catch (err) {
        setDepositError(
          err instanceof Error ? err.message : "افزایش موجودی ناموفق بود."
        )
      }
    })
  }

  function handleWithdrawSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isPending) return

    setWithdrawError(undefined)
    const amount = Number(withdrawAmount.replace(/[^\d]/g, ""))
    if (!Number.isFinite(amount) || amount <= 0) {
      setWithdrawError("مبلغ تومان معتبر وارد کنید.")
      return
    }
    if (!isValidCardNumber(cardNumber)) {
      setWithdrawError("شماره کارت باید ۱۶ رقم باشد.")
      return
    }

    startTransition(async () => {
      try {
        const next = await withdrawWallet({
          mobile,
          amountToman: amount,
          cardNumber: normalizeCardNumber(cardNumber),
        })
        onWalletChange(next.wallet)
        resetWithdrawForm()
        setWithdrawOpen(false)
      } catch (err) {
        setWithdrawError(
          err instanceof Error ? err.message : "برداشت ناموفق بود."
        )
      }
    })
  }

  return (
    <Card className="shadow-none ring-foreground/10">
      <CardHeader className="gap-2">
        <CardTitle className="text-lg sm:text-xl">کیف پول</CardTitle>
        <CardDescription>
          موجودی به تومان نمایش داده می‌شود؛ ذخیره داخلی به ریال است.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-6">
        <div className="rounded-xl bg-muted/50 p-4">
          <p className="text-sm text-muted-foreground">موجودی فعلی</p>
          <MoneyAmount
            amountRial={wallet.balanceRial}
            tone="neutral"
            showSign={false}
            className="mt-1 text-2xl font-semibold sm:text-3xl"
          />
        </div>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <Dialog
            open={depositOpen}
            onOpenChange={(open) => {
              setDepositOpen(open)
              if (!open) resetDepositForm()
            }}
          >
            <DialogTrigger
              render={<Button className="h-11 w-full" disabled={isPending} />}
            >
              افزایش موجودی
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle>افزایش موجودی</DialogTitle>
                <DialogDescription>
                  مبلغ موردنظر را به تومان وارد کنید.
                </DialogDescription>
              </DialogHeader>
              <form
                className="flex flex-col gap-4"
                onSubmit={handleDepositSubmit}
                noValidate
              >
                <InputWithSuffix
                  id="deposit-amount"
                  label="مبلغ"
                  suffix="تومان"
                  dir="ltr"
                  autoFocus
                  inputMode="numeric"
                  autoComplete="transaction-amount"
                  placeholder="مثلاً 50000"
                  className="text-start tabular-nums"
                  value={depositAmount}
                  disabled={isPending}
                  onChange={(event) => {
                    setDepositAmount(event.target.value.replace(/[^\d]/g, ""))
                    setDepositError(undefined)
                  }}
                />
                {depositError ? (
                  <p className="text-sm text-destructive" role="alert">
                    {depositError}
                  </p>
                ) : null}
                <DialogFooter>
                  <Button
                    type="submit"
                    className="h-11 w-full"
                    disabled={isPending}
                  >
                    {isPending ? "در حال انجام..." : "ثبت افزایش موجودی"}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>

          <Dialog
            open={withdrawOpen}
            onOpenChange={(open) => {
              setWithdrawOpen(open)
              if (!open) resetWithdrawForm()
            }}
          >
            <DialogTrigger
              render={
                <Button
                  variant="outline"
                  className="h-11 w-full"
                  disabled={isPending}
                />
              }
            >
              برداشت
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle>برداشت وجه</DialogTitle>
                <DialogDescription>
                  مبلغ و شماره کارت مقصد را وارد کنید.
                </DialogDescription>
              </DialogHeader>
              <form
                className="flex flex-col gap-4"
                onSubmit={handleWithdrawSubmit}
                noValidate
              >
                <InputWithSuffix
                  id="withdraw-amount"
                  label="مبلغ"
                  suffix="تومان"
                  dir="ltr"
                  autoFocus
                  inputMode="numeric"
                  autoComplete="transaction-amount"
                  placeholder="مثلاً 50000"
                  className="text-start tabular-nums"
                  value={withdrawAmount}
                  disabled={isPending}
                  onChange={(event) => {
                    setWithdrawAmount(event.target.value.replace(/[^\d]/g, ""))
                    setWithdrawError(undefined)
                  }}
                />
                <TextInputField
                  id="withdraw-card"
                  label="شماره کارت"
                  dir="ltr"
                  inputMode="numeric"
                  autoComplete="cc-number"
                  placeholder="6037 **** **** ****"
                  description={
                    <>
                      ۱۶ رقم، فرمت:{" "}
                      <span dir="ltr" className="inline-block tabular-nums">
                        **** **** **** ****
                      </span>
                    </>
                  }
                  className="text-start tabular-nums"
                  value={formatCardNumberDisplay(cardNumber)}
                  disabled={isPending}
                  onChange={(event) => {
                    setCardNumber(normalizeCardNumber(event.target.value))
                    setWithdrawError(undefined)
                  }}
                />
                {withdrawError ? (
                  <p className="text-sm text-destructive" role="alert">
                    {withdrawError}
                  </p>
                ) : null}
                <DialogFooter>
                  <Button
                    type="submit"
                    className="h-11 w-full"
                    disabled={isPending}
                  >
                    {isPending ? "در حال انجام..." : "ثبت برداشت"}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <Separator />

        <section className="flex flex-col gap-3" aria-labelledby="tx-heading">
          <h3 id="tx-heading" className="text-base font-medium">
            تراکنش‌ها
          </h3>
          {wallet.transactions.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              هنوز تراکنشی ثبت نشده است.
            </p>
          ) : (
            <ul className="flex flex-col gap-3">
              {wallet.transactions.map((transaction) => (
                <li
                  key={transaction.id}
                  className="flex flex-col gap-2 rounded-xl border border-border/70 p-3 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-2">
                      <Badge
                        variant={
                          transaction.type === "deposit"
                            ? "secondary"
                            : "outline"
                        }
                      >
                        {transaction.type === "deposit"
                          ? "افزایش"
                          : "برداشت"}
                      </Badge>
                      <MoneyAmount
                        amountRial={transaction.amountRial}
                        tone={
                          transaction.type === "deposit"
                            ? "positive"
                            : "negative"
                        }
                        className="text-sm"
                      />
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {transaction.note}
                    </p>
                  </div>
                  <time
                    className="flex flex-col items-start gap-0.5 text-xs text-muted-foreground sm:items-end"
                    dateTime={transaction.createdAt}
                  >
                    <span className="tabular-nums">
                      {formatTehranJalali(transaction.createdAt)}
                    </span>
                    <span>{formatRelativeTehran(transaction.createdAt)}</span>
                  </time>
                </li>
              ))}
            </ul>
          )}
        </section>
      </CardContent>
    </Card>
  )
}
