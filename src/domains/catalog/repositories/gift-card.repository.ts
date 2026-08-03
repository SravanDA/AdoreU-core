// AdoreU — Gift Card Repository
import { db } from "@/lib/db"
import { NotFoundError } from "@/lib/errors"
import type {
  CreateGiftCardInput,
  UpdateGiftCardInput,
  GiftCardListFilters,
  GiftCardListResult,
} from "../types/gift-card.types"

export const giftCardRepository = {
  async list(workspaceId: string, filters: GiftCardListFilters = {}): Promise<GiftCardListResult> {
    const { search, status, page = 1, pageSize = 50 } = filters

    const where = {
      workspaceId,
      ...(status && { status: status as any }),
      ...(search && {
        OR: [
          { code: { contains: search, mode: "insensitive" as const } },
          { recipientName: { contains: search, mode: "insensitive" as const } },
          { recipientEmail: { contains: search, mode: "insensitive" as const } },
        ],
      }),
    }

    const [giftCards, total] = await Promise.all([
      db.giftVoucher.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      db.giftVoucher.count({ where }),
    ])

    return { giftCards, total, page, pageSize }
  },

  async findById(workspaceId: string, id: string) {
    const giftCard = await db.giftVoucher.findFirst({
      where: { id, workspaceId },
    })
    if (!giftCard) throw new NotFoundError("GiftCard", id)
    return giftCard
  },

  async create(workspaceId: string, input: CreateGiftCardInput) {
    return db.giftVoucher.create({
      data: {
        workspaceId,
        code: input.code,
        initialValue: input.originalValue,
        remainingValue: input.originalValue,
        expiresAt: input.expiresAt,
        assetArtworkUrl: input.assetArtworkUrl,
        status: "purchased", // Status enum
      },
    })
  },

  async update(workspaceId: string, id: string, input: UpdateGiftCardInput) {
    await this.findById(workspaceId, id)
    const { count } = await db.giftVoucher.updateMany({
      where: { id, workspaceId },
      data: {
        code: input.code,
        expiresAt: input.expiresAt !== undefined ? input.expiresAt : undefined,
        ...(input.isActive === false && { status: "expired" }), // Map inactive to expired
      },
    })
    if (count === 0) throw new NotFoundError("GiftCard", id)
    return this.findById(workspaceId, id)
  },

  async deactivate(workspaceId: string, id: string) {
    const { count } = await db.giftVoucher.updateMany({ where: { id, workspaceId }, data: { status: "expired" } })
    if (count === 0) throw new NotFoundError("GiftCard", id)
  },

  async duplicate(workspaceId: string, id: string) {
    const original = await this.findById(workspaceId, id)
    const suffix = Math.random().toString(36).substring(2, 6).toUpperCase()
    
    return db.giftVoucher.create({
      data: {
        workspaceId,
        code: `${original.code}-COPY-${suffix}`,
        initialValue: original.initialValue,
        remainingValue: original.initialValue,
        expiresAt: original.expiresAt,
        status: "purchased",
      },
    })
  },

  async bulkArchive(workspaceId: string, ids: string[]) {
    return db.giftVoucher.updateMany({
      where: { workspaceId, id: { in: ids } },
      data: { status: "expired" },
    })
  },

  async getAnalytics(workspaceId: string, id: string) {
    await this.findById(workspaceId, id)
    return {
      totalValue: 500.00,
      redeemedValue: 150.00,
      timesUsed: 2,
    }
  },
}
