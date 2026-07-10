import { toast } from "sonner"
import { success, warnings, errors, loading } from "./experience-language"

// AdoreU — Experience Language Registry
// Centralized validation library replacing generic SaaS toasts with luxury hospitality messaging.

export const ValidationLibrary = {
  success: {
    appointmentBooked: () => toast.success(success.guest.appointmentBooked),
    appointmentUpdated: () => toast.success(success.guest.appointmentUpdated),
    guestCheckedIn: (guestName: string) => toast.success(success.guest.guestCheckedIn(guestName)),
    serviceStarted: () => toast.success(success.guest.visitCompleted), // Changed slightly for naming
    serviceCompleted: () => toast.success(success.guest.visitCompleted),
    paymentReceived: () => toast.success(success.financial.paymentComplete),
    membershipActivated: () => toast.success(success.financial.membershipActivated),
    packageRedeemed: () => toast.success(success.financial.packageApplied),
    profileUpdated: () => toast.success(success.generic.saved),
    guestCreated: () => toast.success(success.guest.guestCreated),
    invitationSent: () => toast.success(success.team.invitationSent),
    professionalAdded: () => toast.success(success.team.professionalAdded),
    scheduleUpdated: () => toast.success(success.team.scheduleUpdated),
    daySettled: () => toast.success(success.financial.daySettled),
    refundCompleted: () => toast.success(success.financial.refundCompleted),
    actionCompleted: () => toast.success(success.generic.actionCompleted),
  },
  
  warning: {
    limitedAvailability: () => toast.warning(warnings.scheduling.onlyOneRemaining),
    doubleBooking: () => toast.warning(warnings.scheduling.alreadyScheduled),
    roomUnavailable: () => toast.warning(warnings.scheduling.roomReserved),
    packageExhausted: () => toast.warning(warnings.memberships.packageExhausted),
    professionalUnavailable: () => toast.warning(warnings.scheduling.professionalUnavailable),
    resourceConflict: () => toast.warning(warnings.scheduling.resourceConflict),
    expiresSoon: () => toast.warning(warnings.memberships.expiresSoon),
    benefitApplied: () => toast.warning(warnings.memberships.benefitApplied),
    paymentExceedsBalance: () => toast.warning(warnings.financial.paymentExceedsBalance),
    invoiceSettled: () => toast.warning(warnings.financial.invoiceSettled),
  },

  recovery: {
    actionFailed: () => toast.error(errors.generic.default),
    saveSafe: () => toast.error(errors.generic.safe),
    conflictDetected: () => toast.error(warnings.scheduling.resourceConflict),
    tryAgain: () => toast.error(errors.generic.tryAgain),
    connectivityInterrupted: () => toast.error(errors.connectivity.interrupted),
    checkConnection: () => toast.error(errors.connectivity.checkConnection),
    paymentUnreachable: () => toast.error(errors.payments.unreachable),
    paymentNotProcessed: () => toast.error(errors.payments.notProcessed),
    paymentTryAgain: () => toast.error(errors.payments.tryAgain),
    cannotReserve: () => toast.error(errors.booking.cannotReserve),
    availabilityChanged: () => toast.error(errors.booking.availabilityChanged),
    chooseAnother: () => toast.error(errors.booking.chooseAnother),
  },

  progress: {
    saving: () => toast.info(loading.today),
    processing: () => toast.info(loading.checkout),
  }
}
