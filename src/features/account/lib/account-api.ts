import {
  applyWalletTransaction,
  getAccountState,
  updateProfile,
} from "@/features/account/lib/account-store"
import type { AccountState, UserProfile } from "@/features/account/lib/types"

function delay(ms = 500) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms)
  })
}

/** Fetch account profile + wallet. */
export async function fetchAccount(mobile: string): Promise<AccountState> {
  await delay()
  return getAccountState(mobile)
}

/** Save profile name fields. */
export async function saveProfileNames(options: {
  mobile: string
  firstName: string
  lastName: string
}): Promise<UserProfile> {
  await delay()
  return updateProfile(options.mobile, {
    firstName: options.firstName.trim(),
    lastName: options.lastName.trim(),
  })
}

/** Save or clear avatar data URL. */
export async function saveProfileAvatar(options: {
  mobile: string
  avatarDataUrl: string | null
}): Promise<UserProfile> {
  await delay()
  return updateProfile(options.mobile, {
    avatarDataUrl: options.avatarDataUrl,
  })
}

/** Deposit toman amount into wallet (stored as Rial). */
export async function depositWallet(options: {
  mobile: string
  amountToman: number
}): Promise<AccountState> {
  await delay()
  return applyWalletTransaction({
    mobile: options.mobile,
    type: "deposit",
    amountRial: Math.trunc(options.amountToman) * 10,
    note: "افزایش موجودی کیف پول",
  })
}

/** Withdraw toman amount from wallet (stored as Rial). */
export async function withdrawWallet(options: {
  mobile: string
  amountToman: number
  cardNumber: string
}): Promise<AccountState> {
  await delay()
  const card = options.cardNumber.replace(/\D/g, "")
  const maskedCard =
    card.length === 16
      ? `${card.slice(0, 4)} **** **** ${card.slice(12)}`
      : "کارت نامشخص"

  return applyWalletTransaction({
    mobile: options.mobile,
    type: "withdraw",
    amountRial: Math.trunc(options.amountToman) * 10,
    note: `برداشت به کارت ${maskedCard}`,
  })
}
