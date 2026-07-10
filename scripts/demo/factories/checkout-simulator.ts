import { PrismaClient } from '@prisma/client';

export const simulateCheckout = async (prisma: any, workspaceId: string, appointmentId: string, customerId: string, staffId: string) => {
  // 1. Create Invoice
  const subtotal = Math.floor(Math.random() * 200) + 50; // Random ticket size 50 - 250
  
  // Payment Mix: 40% Card, 25% UPI, 20% Cash, 10% Split, 5% Voucher
  const mixRand = Math.random();
  let paymentMethod = 'card';
  if (mixRand > 0.4 && mixRand <= 0.65) paymentMethod = 'upi';
  else if (mixRand > 0.65 && mixRand <= 0.85) paymentMethod = 'cash';
  else if (mixRand > 0.85 && mixRand <= 0.95) paymentMethod = 'split';
  else paymentMethod = 'voucher';

  const tipAmount = Math.random() > 0.5 ? Math.floor(subtotal * 0.2) : 0; // 50% chance of 20% tip

  const invoice = await prisma.invoice.create({
    data: {
      workspaceId,
      customerId,
      appointmentId,
      invoiceNumber: `SIM-${Math.floor(Math.random() * 10000)}`,
      subtotal,
      totalAmount: subtotal + tipAmount,
      amountPaid: subtotal + tipAmount,
      balanceDue: 0,
      status: 'paid',
      source: 'simulation',
      tipAmount,
    }
  });

  // 2. Create Invoice Item (Single routine item)
  await prisma.invoiceItem.create({
    data: {
      workspaceId,
      invoiceId: invoice.id,
      itemType: 'service',
      itemId: 'sim-service-1',
      itemName: 'Simulated Haircut',
      unitPrice: subtotal,
      totalPrice: subtotal,
      soldByStaffId: staffId,
    }
  });

  // 3. Create Payment
  if (paymentMethod !== 'split') {
    await prisma.payment.create({
      data: {
        workspaceId,
        invoiceId: invoice.id,
        amount: subtotal + tipAmount,
        method: paymentMethod as any,
        status: 'completed',
        source: 'simulation',
        gratuityAmount: tipAmount,
        gratuityStaffId: staffId
      }
    });
  } else {
    // Split 50/50 Card/Cash
    const half = subtotal / 2;
    await prisma.payment.create({
      data: {
        workspaceId, invoiceId: invoice.id, amount: half + tipAmount, method: 'card', status: 'completed', source: 'simulation', gratuityAmount: tipAmount, gratuityStaffId: staffId
      }
    });
    await prisma.payment.create({
      data: {
        workspaceId, invoiceId: invoice.id, amount: half, method: 'cash', status: 'completed', source: 'simulation'
      }
    });
  }

  return invoice;
};
