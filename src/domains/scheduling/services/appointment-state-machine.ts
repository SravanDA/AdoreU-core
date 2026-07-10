import { StateMachine } from "@/lib/state-machine"

export type AppointmentStatus = 
  | "pending_deposit"
  | "booked"
  | "confirmed"
  | "checked_in"
  | "in_service"
  | "processing"
  | "service_complete"
  | "checkout_pending"
  | "checked_out"
  | "completed"
  | "cancelled"
  | "no_show"

export interface AppointmentContext {
  appointmentId: string;
  depositRequired: boolean;
  depositPaid: boolean;
  // Other context details that guards might need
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
      { to: "completed" },
      { to: "cancelled" },
      { to: "no_show" }
    ],
    "confirmed": [
      { to: "booked" },
      { to: "checked_in" },
      { to: "in_service" },
      { to: "completed" },
      { to: "cancelled" },
      { to: "no_show" }
    ],
    "checked_in": [
      { to: "booked" },
      { to: "confirmed" },
      { to: "in_service" },
      { to: "completed" },
      { to: "cancelled" },
      { to: "no_show" }
    ],
    "in_service": [
      { to: "booked" },
      { to: "confirmed" },
      { to: "checked_in" },
      { to: "processing" },
      { to: "service_complete" },
      { to: "completed" },
      { to: "cancelled" }
    ],
    "processing": [
      { to: "in_service" },
      { to: "service_complete" },
      { to: "completed" }
    ],
    "service_complete": [
      { to: "checkout_pending" },
      { to: "completed" }
    ],
    "checkout_pending": [
      { to: "checked_out" },
      { to: "completed" }
    ],
    "checked_out": [
      { to: ["completed"] as AppointmentStatus[] }
    ],
    "completed": [],
    "cancelled": [],
    "no_show": []
  }
})
