import { db } from "@/lib/db"
import { eventBus } from "@/lib/events"
import { EventTypes } from "@/lib/events"

function generateVoucherCode() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let result = '';
  for (let i = 0; i < 12; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
    if (i === 3 || i === 7) result += '-';
  }
  return result;
}

export const giftCardCheckoutService = {
  async issueGiftCard(workspaceId: string, value: number, purchaserId?: string, expiresAt?: Date, createdBy?: string) {
    const code = generateVoucherCode();
    
    const voucher = await db.giftVoucher.create({
      data: {
        workspaceId,
        code,
        initialValue: value,
        remainingValue: value,
        status: "purchased",
        purchaserId: purchaserId || null,
        expiresAt: expiresAt || new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // Default 1 year
      }
    });

    await eventBus.emit(EventTypes.INVOICE_CREATED, { // Using a generic event if specific gift card one doesn't exist yet
      type: EventTypes.GIFT_CARD_ISSUED,
      workspaceId,
      entityType: "gift_voucher",
      entityId: voucher.id,
      timestamp: new Date(),
      performedBy: createdBy,
      payload: { value, code }
    });

    return voucher;
  },

  async checkBalance(workspaceId: string, code: string) {
    const voucher = await db.giftVoucher.findFirst({
      where: { workspaceId, code }
    });

    if (!voucher) {
      throw new Error("Gift card not found");
    }

    if (voucher.status === "expired" || (voucher.expiresAt && voucher.expiresAt < new Date())) {
      throw new Error("Gift card has expired");
    }

    return {
      valid: voucher.status === "purchased" || voucher.status === "partially_redeemed",
      balance: voucher.remainingValue,
      status: voucher.status,
      expiresAt: voucher.expiresAt
    };
  },

  async redeemGiftCard(workspaceId: string, code: string, amount: number, invoiceId?: string, redeemedById?: string) {
    return db.$transaction(async (tx) => {
      const voucher = await tx.giftVoucher.findFirst({
        where: { workspaceId, code }
      });

      if (!voucher) throw new Error("Gift card not found");
      if (voucher.status === "expired") throw new Error("Gift card has expired");
      if (voucher.status === "exhausted" || Number(voucher.remainingValue) <= 0) throw new Error("Gift card has zero balance");
      if (Number(voucher.remainingValue) < amount) throw new Error(`Insufficient balance. Remaining: ${voucher.remainingValue}`);

      const newBalance = Number(voucher.remainingValue) - amount;
      const newStatus = newBalance <= 0 ? "exhausted" : "partially_redeemed";

      const updated = await tx.giftVoucher.update({
        where: { id: voucher.id },
        data: {
          remainingValue: newBalance,
          status: newStatus
        }
      });

      await eventBus.emit(EventTypes.PAYMENT_RECEIVED, {
        type: EventTypes.GIFT_CARD_REDEEMED,
        workspaceId,
        entityType: "gift_voucher",
        entityId: voucher.id,
        timestamp: new Date(),
        performedBy: redeemedById,
        payload: { amountRedeemed: amount, newBalance, invoiceId }
      });

      return updated;
    });
  }
};
