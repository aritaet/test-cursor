"use client"

import {
  useEffect,
  useState,
  useTransition,
  type FormEvent,
} from "react"
import { useRouter } from "next/navigation"

import { TextInputField } from "@/components/molecules/form-field"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field"
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp"
import { requestLoginOtp, verifyLoginOtp } from "@/features/auth/lib/auth-api"
import { createServerAuthSession } from "@/features/auth/lib/session-api"
import {
  getAuthSession,
  setAuthSession,
} from "@/features/auth/lib/session"
import { getRTLIcon } from "@/lib/rtl"
import {
  formatIranMobileDisplay,
  isValidIranMobile,
  maskMobile,
  normalizeIranMobile,
} from "@/lib/phone"

const StartArrowIcon = getRTLIcon("arrow", "start")
const OTP_LENGTH = 5
const RESEND_SECONDS = 120

type Step = "phone" | "otp"

/** Mobile-first login: phone number, then OTP verification. */
export function LoginForm() {
  const router = useRouter()
  const [step, setStep] = useState<Step>("phone")
  const [mobile, setMobile] = useState("")
  const [otp, setOtp] = useState("")
  const [error, setError] = useState<string | undefined>()
  const [success, setSuccess] = useState<string | undefined>()
  const [secondsLeft, setSecondsLeft] = useState(0)
  const [isPending, startTransition] = useTransition()

  useEffect(() => {
    if (getAuthSession()) {
      router.replace("/account")
    }
  }, [router])

  useEffect(() => {
    if (secondsLeft <= 0) return
    const timer = window.setTimeout(() => {
      setSecondsLeft((value) => value - 1)
    }, 1000)
    return () => window.clearTimeout(timer)
  }, [secondsLeft])

  function handlePhoneSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isPending) return

    setError(undefined)
    setSuccess(undefined)

    if (!isValidIranMobile(mobile)) {
      setError("شماره موبایل معتبر نیست. مثال: ۰۹۱۲۳۴۵۶۷۸۹")
      return
    }

    startTransition(async () => {
      try {
        const result = await requestLoginOtp(mobile)
        setMobile(result.mobile)
        setOtp("")
        setSecondsLeft(result.expiresInSeconds || RESEND_SECONDS)
        setStep("otp")
        setSuccess("کد تأیید ارسال شد.")
      } catch {
        setError("ارسال کد با مشکل مواجه شد. دوباره تلاش کنید.")
      }
    })
  }

  function handleOtpSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isPending) return

    setError(undefined)
    setSuccess(undefined)

    if (otp.trim().length !== OTP_LENGTH) {
      setError(`کد تأیید باید ${OTP_LENGTH} رقم باشد.`)
      return
    }

    startTransition(async () => {
      try {
        await verifyLoginOtp({ mobile, code: otp })
        setAuthSession(mobile)
        await createServerAuthSession(mobile)
        setSuccess("ورود موفق بود. در حال انتقال...")
        router.replace("/account")
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "کد تأیید نادرست است."
        )
      }
    })
  }

  function handleResend() {
    if (isPending || secondsLeft > 0) return

    setError(undefined)
    setSuccess(undefined)

    startTransition(async () => {
      try {
        const result = await requestLoginOtp(mobile)
        setSecondsLeft(result.expiresInSeconds || RESEND_SECONDS)
        setOtp("")
        setSuccess("کد جدید ارسال شد.")
      } catch {
        setError("ارسال مجدد کد ناموفق بود.")
      }
    })
  }

  return (
    <Card className="w-full max-w-md shadow-none ring-foreground/10">
      <CardHeader className="gap-2">
        <CardTitle className="text-xl sm:text-2xl">ورود با موبایل</CardTitle>
        <CardDescription>
          {step === "phone" ? (
            "شماره موبایل خود را وارد کنید تا کد تأیید برایتان ارسال شود."
          ) : (
            <>
              کد ۵ رقمی ارسال‌شده به{" "}
              <span dir="ltr" className="inline-block font-medium tabular-nums">
                {maskMobile(mobile)}
              </span>{" "}
              را وارد کنید.
            </>
          )}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {step === "phone" ? (
          <form className="flex flex-col gap-4" onSubmit={handlePhoneSubmit} noValidate>
            <TextInputField
              id="mobile"
              label="شماره موبایل"
              dir="ltr"
              autoFocus
              inputMode="tel"
              autoComplete="tel"
              enterKeyHint="done"
              placeholder="09** *** ** **"
              description={
                <>
                  فرمت نمایش:{" "}
                  <span dir="ltr" className="inline-block tabular-nums">
                    09** *** ** **
                  </span>
                </>
              }
              error={error}
              value={formatIranMobileDisplay(mobile)}
              className="text-start tabular-nums"
              disabled={isPending}
              onChange={(event) => {
                setMobile(normalizeIranMobile(event.target.value))
                setError(undefined)
              }}
            />
            {success ? (
              <p className="text-sm text-muted-foreground" role="status">
                {success}
              </p>
            ) : null}
            <Button
              type="submit"
              size="lg"
              className="h-11 w-full text-base"
              disabled={isPending}
            >
              {isPending ? "در حال ارسال..." : "دریافت کد تأیید"}
              {!isPending ? (
                <StartArrowIcon
                  data-icon="inline-end"
                  className="rtl:rotate-180"
                />
              ) : null}
            </Button>
          </form>
        ) : (
          <form className="flex flex-col gap-4" onSubmit={handleOtpSubmit} noValidate>
            <Field data-invalid={error ? true : undefined}>
              <FieldLabel htmlFor="otp">کد تأیید</FieldLabel>
              <InputOTP
                id="otp"
                maxLength={OTP_LENGTH}
                value={otp}
                disabled={isPending}
                autoComplete="one-time-code"
                inputMode="numeric"
                containerClassName="w-full justify-between gap-2"
                aria-invalid={Boolean(error)}
                onChange={(value) => {
                  setOtp(value.replace(/\D/g, "").slice(0, OTP_LENGTH))
                  setError(undefined)
                }}
              >
                <InputOTPGroup className="w-full justify-between gap-2">
                  {Array.from({ length: OTP_LENGTH }, (_, index) => (
                    <InputOTPSlot
                      key={index}
                      index={index}
                      className="size-11 flex-1 rounded-lg border text-base first:rounded-lg last:rounded-lg sm:size-12"
                    />
                  ))}
                </InputOTPGroup>
              </InputOTP>
              <FieldDescription>
                کد را از پیامک بخوانید. می‌توانید از پیشنهاد خودکار مرورگر هم استفاده کنید.
              </FieldDescription>
              {error ? <FieldError>{error}</FieldError> : null}
            </Field>

            {success ? (
              <p className="text-sm text-muted-foreground" role="status">
                {success}
              </p>
            ) : null}

            <Button
              type="submit"
              size="lg"
              className="h-11 w-full text-base"
              disabled={isPending}
            >
              {isPending ? "در حال بررسی..." : "تأیید و ورود"}
            </Button>

            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <Button
                type="button"
                variant="ghost"
                className="h-11 w-full sm:w-auto"
                disabled={isPending}
                onClick={() => {
                  setStep("phone")
                  setOtp("")
                  setError(undefined)
                  setSuccess(undefined)
                }}
              >
                تغییر شماره موبایل
              </Button>
              <Button
                type="button"
                variant="outline"
                className="h-11 w-full sm:w-auto"
                disabled={isPending || secondsLeft > 0}
                onClick={handleResend}
              >
                {secondsLeft > 0
                  ? `ارسال مجدد (${secondsLeft})`
                  : "ارسال مجدد کد"}
              </Button>
            </div>
          </form>
        )}
      </CardContent>
    </Card>
  )
}
