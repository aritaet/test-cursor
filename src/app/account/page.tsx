import type { Metadata } from "next"

import { AccountPageClient } from "@/features/account/components/account-page-client"

export const metadata: Metadata = {
  title: "حساب کاربری",
  description: "مدیریت پروفایل، آواتار و کیف پول کاربری.",
  robots: {
    index: false,
    follow: false,
  },
}

export default function AccountPage() {
  return (
    <main className="flex min-h-full flex-1 flex-col bg-background">
      <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-6 px-4 py-8 sm:px-6 sm:py-10">
        <AccountPageClient />
      </div>
    </main>
  )
}
