export const ReceiptMessages = {
  firstVisit: "Thank you for visiting us today. We hope this is the beginning of a beautiful relationship.",
  returningVIP: "It is always a pleasure welcoming you back. Thank you for your continued trust in us.",
  membershipGuest: "Thank you for being a valued member. Your presence elevates our space.",
  journeyGuest: "We look forward to seeing your progress on your personal journey.",
  standard: "Thank you for choosing AdoreU. We look forward to welcoming you again.",
  refund: "We apologize if your experience fell short. This refund has been processed with our compliments.",
  creditNote: "Please accept this credit as a gesture of our commitment to your satisfaction."
};

export function getReceiptMessage(guestType: 'firstVisit' | 'vip' | 'member' | 'journey' | 'standard'): string {
  switch (guestType) {
    case 'firstVisit': return ReceiptMessages.firstVisit;
    case 'vip': return ReceiptMessages.returningVIP;
    case 'member': return ReceiptMessages.membershipGuest;
    case 'journey': return ReceiptMessages.journeyGuest;
    default: return ReceiptMessages.standard;
  }
}
