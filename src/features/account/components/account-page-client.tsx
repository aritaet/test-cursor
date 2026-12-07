"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"

import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { ProfileSection } from "@/features/account/components/profile-section"
import { WalletSection } from "@/features/account/components/wallet-section"
import { fetchAccount } from "@/features/account/lib/account-api"
import type { AccountState } from "@/features/account/lib/types"
import {
  clearServerAuthSession,
  createServerAuthSession,
} from "@/features/auth/lib/session-api"
import {
  clearAuthSession,
  getAuthSession,
} from "@/features/auth/lib/session"

/** Client account shell with auth guard, profile, and wallet. */
export function AccountPageClient() {
  const router = useRouter()
  const [account, setAccount] = useState<AccountState | null>(null)
  const [mobile, setMobile] = useState<string | null>(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const session = getAuthSession()
    if (!session) {
      router.replace("/login")
      return
    }

    setMobile(session.mobile)
    let cancelled = false

    void createServerAuthSession(session.mobile).catch(() => {
      // Cookie sync is best-effort for already-logged-in clients.
    })

    fetchAccount(session.mobile)
      .then((state) => {
        if (!cancelled) {
          setAccount(state)
          setReady(true)
        }
      })
      .catch(() => {
        if (!cancelled) {
          setReady(true)
        }
      })

    return () => {
      cancelled = true
    }
  }, [router])

  function handleLogout() {
    void clearServerAuthSession()
    clearAuthSession()
    router.replace("/login")
  }

  if (!ready || !mobile) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-48 w-full rounded-xl" />
        <Skeleton className="h-72 w-full rounded-xl" />
      </div>
    )
  }

  if (!account) {
    return (
      <div className="flex flex-col gap-4">
        <p className="text-sm text-destructive" role="alert">
          بارگذاری حساب کاربری ناموفق بود.
        </p>
        <Button className="h-11 w-full sm:w-auto" onClick={() => router.refresh()}>
          تلاش مجدد
        </Button>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-1">
          <h1 className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">
            حساب کاربری
          </h1>
          <p className="text-sm text-muted-foreground sm:text-base">
            مدیریت پروفایل و کیف پول
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          className="h-11 w-full sm:w-auto"
          onClick={handleLogout}
        >
          خروج
        </Button>
      </div>

      <ProfileSection
        profile={account.profile}
        onProfileChange={(profile) =>
          setAccount((current) =>
            current ? { ...current, profile } : current
          )
        }
      />

      <WalletSection
        mobile={mobile}
        wallet={account.wallet}
        onWalletChange={(wallet) =>
          setAccount((current) =>
            current ? { ...current, wallet } : current
          )
        }
      />
    </div>
  )
}
