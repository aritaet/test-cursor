import type { Metadata } from "next"

import { LoginForm } from "@/features/auth/components/login-form"

export const metadata: Metadata = {
  title: "ورود با موبایل",
  description:
    "ورود امن به حساب کاربری با شماره موبایل و کد تأیید یک‌بارمصرف (OTP).",
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    title: "ورود با موبایل",
    description:
      "ورود امن به حساب کاربری با شماره موبایل و کد تأیید یک‌بارمصرف (OTP).",
    locale: "fa_IR",
    type: "website",
  },
  alternates: {
    canonical: "/login",
  },
}

export default function LoginPage() {
  return (
    <main className="flex min-h-full flex-1 flex-col bg-background">
      <div className="mx-auto flex w-full max-w-lg flex-1 flex-col justify-center gap-6 px-4 py-8 sm:px-6 sm:py-12">
        <header className="flex flex-col gap-2 text-start">
          <p className="text-sm font-medium text-muted-foreground">حساب کاربری</p>
          <h1 className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">
            ورود
          </h1>
          <p className="max-w-prose text-sm text-muted-foreground sm:text-base">
            بدون رمز عبور؛ فقط موبایل و کد پیامکی.
          </p>
        </header>
        <LoginForm />
      </div>
    </main>
  )
}
