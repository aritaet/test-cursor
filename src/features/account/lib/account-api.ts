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

async function readErrorMessage(response: Response) {
  try {
    const data = (await response.json()) as { error?: string }
    if (data.error) return data.error
  } catch {
    // ignore JSON parse errors
  }
  return "عملیات آواتار ناموفق بود."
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

/** Upload processed avatar file to the server and persist URL locally. */
export async function uploadProfileAvatar(options: {
  mobile: string
  file: File
}): Promise<UserProfile> {
  const body = new FormData()
  body.append("file", options.file)

  const response = await fetch("/api/account/avatar", {
    method: "POST",
    body,
  })

  if (!response.ok) {
    throw new Error(await readErrorMessage(response))
  }

  const data = (await response.json()) as { avatarUrl?: string }
  if (!data.avatarUrl) {
    throw new Error("پاسخ سرور برای آواتار نامعتبر است.")
  }

  return updateProfile(options.mobile, {
    avatarUrl: data.avatarUrl,
  })
}

/** Remove avatar on the server and clear local profile URL. */
export async function removeProfileAvatar(options: {
  mobile: string
}): Promise<UserProfile> {
  const response = await fetch("/api/account/avatar", {
    method: "DELETE",
  })

  if (!response.ok) {
    throw new Error(await readErrorMessage(response))
  }

  return updateProfile(options.mobile, {
    avatarUrl: null,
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
