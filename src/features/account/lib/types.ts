export type UserProfile = {
  mobile: string
  firstName: string
  lastName: string
  /** Public avatar URL served from /api/avatars/[id]. */
  avatarUrl: string | null
  updatedAt: string
}

export type WalletTransactionType = "deposit" | "withdraw"

export type WalletTransaction = {
  id: string
  type: WalletTransactionType
  /** Amount in Rial (IRR). */
  amountRial: number
  createdAt: string
  note: string
}

export type WalletState = {
  /** Balance in Rial (IRR). */
  balanceRial: number
  transactions: WalletTransaction[]
}

export type AccountState = {
  profile: UserProfile
  wallet: WalletState
}
