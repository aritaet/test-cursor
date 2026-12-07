import type { AccountState, UserProfile, WalletTransaction } from "@/features/account/lib/types"

const ACCOUNT_KEY = "app.account.state"

type LegacyProfile = Partial<UserProfile> & {
  avatarDataUrl?: string | null
}

function createDefaultAccount(mobile: string): AccountState {
  const now = new Date().toISOString()
  return {
    profile: {
      mobile,
      firstName: "",
      lastName: "",
      avatarUrl: null,
      updatedAt: now,
    },
    wallet: {
      balanceRial: 1_250_000,
      transactions: [
        {
          id: "tx_seed_1",
          type: "deposit",
          amountRial: 1_000_000,
          createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 3).toISOString(),
          note: "شارژ اولیه کیف پول",
        },
        {
          id: "tx_seed_2",
          type: "deposit",
          amountRial: 500_000,
          createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
          note: "افزایش موجودی",
        },
        {
          id: "tx_seed_3",
          type: "withdraw",
          amountRial: 250_000,
          createdAt: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
          note: "برداشت به حساب بانکی",
        },
      ],
    },
  }
}

/** Normalize legacy localStorage profile shape to avatarUrl. */
function normalizeProfile(mobile: string, profile: LegacyProfile | undefined): UserProfile {
  const avatarUrl =
    typeof profile?.avatarUrl === "string" && profile.avatarUrl.startsWith("/api/avatars/")
      ? profile.avatarUrl
      : null

  return {
    mobile,
    firstName: profile?.firstName ?? "",
    lastName: profile?.lastName ?? "",
    avatarUrl,
    updatedAt: profile?.updatedAt ?? new Date().toISOString(),
  }
}

/** Load account state for a mobile; create defaults if missing. */
export function getAccountState(mobile: string): AccountState {
  if (typeof window === "undefined") return createDefaultAccount(mobile)

  try {
    const raw = window.localStorage.getItem(ACCOUNT_KEY)
    if (!raw) {
      const created = createDefaultAccount(mobile)
      window.localStorage.setItem(ACCOUNT_KEY, JSON.stringify(created))
      return created
    }

    const parsed = JSON.parse(raw) as AccountState & {
      profile?: LegacyProfile
    }
    if (parsed.profile?.mobile !== mobile) {
      const created = createDefaultAccount(mobile)
      window.localStorage.setItem(ACCOUNT_KEY, JSON.stringify(created))
      return created
    }

    return {
      profile: normalizeProfile(mobile, parsed.profile),
      wallet: {
        balanceRial: Number(parsed.wallet?.balanceRial) || 0,
        transactions: Array.isArray(parsed.wallet?.transactions)
          ? parsed.wallet.transactions
          : [],
      },
    }
  } catch {
    return createDefaultAccount(mobile)
  }
}

function saveAccountState(state: AccountState) {
  window.localStorage.setItem(ACCOUNT_KEY, JSON.stringify(state))
}

/** Update profile fields and persist. */
export function updateProfile(
  mobile: string,
  patch: Partial<Pick<UserProfile, "firstName" | "lastName" | "avatarUrl">>
): UserProfile {
  const state = getAccountState(mobile)
  state.profile = {
    ...state.profile,
    ...patch,
    updatedAt: new Date().toISOString(),
  }
  saveAccountState(state)
  return state.profile
}

/** Apply wallet mutation and append transaction. */
export function applyWalletTransaction(options: {
  mobile: string
  type: WalletTransaction["type"]
  amountRial: number
  note: string
}): AccountState {
  const state = getAccountState(options.mobile)
  const amount = Math.trunc(options.amountRial)

  if (amount <= 0) {
    throw new Error("مبلغ باید بیشتر از صفر باشد.")
  }

  if (options.type === "withdraw" && amount > state.wallet.balanceRial) {
    throw new Error("موجودی کافی نیست.")
  }

  const nextBalance =
    options.type === "deposit"
      ? state.wallet.balanceRial + amount
      : state.wallet.balanceRial - amount

  const transaction: WalletTransaction = {
    id: `tx_${Date.now()}`,
    type: options.type,
    amountRial: amount,
    createdAt: new Date().toISOString(),
    note: options.note,
  }

  state.wallet = {
    balanceRial: nextBalance,
    transactions: [transaction, ...state.wallet.transactions],
  }
  saveAccountState(state)
  return state
}
