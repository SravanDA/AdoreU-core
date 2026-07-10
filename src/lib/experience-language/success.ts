export const success = {
  guest: {
    appointmentBooked: "Your guest is reserved.",
    appointmentUpdated: "The visit has been updated.",
    guestCheckedIn: (name: string) => `${name} has arrived.`,
    visitCompleted: "Today’s visit has been completed.",
    guestCreated: "Relationship created."
  },
  financial: {
    paymentComplete: "Payment received.",
    membershipActivated: "Membership is ready.",
    packageApplied: "Package applied.",
    refundCompleted: "Refund processed.",
    daySettled: "Today’s register has been settled."
  },
  team: {
    invitationSent: "Invitation delivered.",
    professionalAdded: "Professional added.",
    scheduleUpdated: "Availability updated."
  },
  generic: {
    saved: "The information has been recorded.",
    actionCompleted: "The action has been completed."
  }
};
