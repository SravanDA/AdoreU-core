import { StateMachine } from "@/lib/state-machine"

export type AppointmentStatus = 
  | "pending_deposit"
  | "booked"
  | "confirmed"
  | "checked_in"
  | "in_service"
  | "service_complete"
  | "completed"
  | "cancelled"
  | "no_show"

export interface AppointmentContext {
  appointmentId: string;
  depositRequired?: boolean;
  depositPaid?: boolean;
  startsAt?: Date;
}

export const appointmentStateMachine = new StateMachine<AppointmentStatus, AppointmentContext>({
  transitions: {
    "pending_deposit": [
      { 
        to: "booked", 
        guard: (ctx) => !ctx.depositRequired || ctx.depositPaid ? true : "Deposit must be paid to book" 
      },
      { to: "cancelled" }
    ],
    "booked": [
      { to: "confirmed" },
      { to: "checked_in" },
      { to: "in_service" },
      { to: "service_complete" },
      { to: "cancelled" },
      { 
        to: "no_show",
        guard: (ctx) => {
          if (!ctx?.startsAt) return true; // allow if no context provided (legacy)
          return new Date() >= ctx.startsAt ? true : "Cannot mark no-show before appointment starts";
        }
      }
    ],
    "confirmed": [
      { to: "checked_in" },
      { to: "in_service" },
      { to: "service_complete" },
      { to: "cancelled" },
      { 
        to: "no_show",
        guard: (ctx) => {
          if (!ctx?.startsAt) return true;
          return new Date() >= ctx.startsAt ? true : "Cannot mark no-show before appointment starts";
        }
      }
    ],
    "checked_in": [
      { to: "booked" },
      { to: "confirmed" },
      { to: "in_service" },
      { to: "service_complete" },
      { to: "cancelled" },
      { to: "no_show" }
    ],
    "in_service": [
      { to: "booked" },
      { to: "confirmed" },
      { to: "checked_in" },
      { to: "service_complete" },
      { to: "cancelled" },
      { to: "no_show" }
    ],
    "service_complete": [
      { to: "in_service" },
      { to: "checked_in" },
      { to: "booked" },
      { to: "completed" }
    ],
    "completed": [],
    "cancelled": [],
    "no_show": []
  }
})

// UI Helper: Get valid next statuses for a given state
export function getValidTransitions(currentStatus: AppointmentStatus, ctx?: AppointmentContext): AppointmentStatus[] {
  const transitions = appointmentStateMachine.config.transitions[currentStatus] || [];
  return transitions
    .filter((t) => {
      if (t.guard && ctx) {
        const guardResult = t.guard(ctx);
        return guardResult === true;
      }
      return true;
    })
    .map((t) => t.to as AppointmentStatus)
    .flat();
}

// When a user jumps states (e.g., booked → checkout), synthesize missing timestamps
export function collapseToState(
  currentStatus: AppointmentStatus,
  targetStatus: AppointmentStatus,
  appointment: { startsAt: Date }
): { synthesized: { checkedInAt?: Date; serviceStartedAt?: Date }; lifecycleSource: "staff" | "auto_collapsed" } {
  const synthesized: { checkedInAt?: Date; serviceStartedAt?: Date } = {}
  let lifecycleSource: "staff" | "auto_collapsed" = "staff"

  const beforeCheckedIn = ["pending_deposit", "booked", "confirmed"].includes(currentStatus)
  const beforeInService = beforeCheckedIn || currentStatus === "checked_in"

  // If jumping to in_service or beyond from before checked_in
  if (beforeCheckedIn && ["in_service", "service_complete", "completed"].includes(targetStatus)) {
    synthesized.checkedInAt = appointment.startsAt
    lifecycleSource = "auto_collapsed"
  }

  // If jumping to service_complete or beyond from before in_service
  if (beforeInService && ["service_complete", "completed"].includes(targetStatus)) {
    synthesized.serviceStartedAt = new Date(appointment.startsAt.getTime() + 5 * 60000) // +5 mins
    lifecycleSource = "auto_collapsed"
  }

  return { synthesized, lifecycleSource }
}

