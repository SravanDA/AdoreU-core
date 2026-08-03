import type { GiftVoucher } from "@prisma/client"

export type GiftCard = GiftVoucher

export interface GiftCardListFilters {
  search?: string
  status?: string
  page?: number
  pageSize?: number
}

export interface GiftCardListResult {
  giftCards: GiftCard[]
  total: number
  page: number
  pageSize: number
}

export interface CreateGiftCardInput {
  code: string
  originalValue: number
  expiresAt?: Date
  recipientName?: string
  recipientEmail?: string
  message?: string
  assetArtworkUrl?: string
}

export interface UpdateGiftCardInput extends Partial<CreateGiftCardInput> {
  isActive?: boolean
}
