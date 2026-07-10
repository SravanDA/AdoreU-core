export interface StateMachineTransition<S extends string, Ctx = any> {
  to: S | S[];
  guard?: (ctx: Ctx) => boolean | string;
  onTransition?: (ctx: Ctx) => void | Promise<void>;
}

export interface StateMachineConfig<S extends string, Ctx = any> {
  initial?: S;
  transitions: Record<S, StateMachineTransition<S, Ctx>[]>;
}

export class StateMachine<S extends string, Ctx = any> {
  constructor(private config: StateMachineConfig<S, Ctx>) {}

  validate(from: S, to: S, ctx?: Ctx): { valid: boolean; reason?: string } {
    const availableTransitions = this.config.transitions[from];
    
    if (!availableTransitions) {
      return { valid: false, reason: `No transitions defined for state '${from}'` };
    }

    for (const transition of availableTransitions) {
      const targetStates = Array.isArray(transition.to) ? transition.to : [transition.to];
      
      if (targetStates.includes(to)) {
        if (transition.guard) {
          const guardResult = transition.guard(ctx as Ctx);
          if (typeof guardResult === 'string') {
            return { valid: false, reason: guardResult };
          }
          if (!guardResult) {
            return { valid: false, reason: `Guard condition failed for transition ${from} -> ${to}` };
          }
        }
        return { valid: true };
      }
    }

    return { valid: false, reason: `Invalid transition from '${from}' to '${to}'` };
  }

  async executeTransition(from: S, to: S, ctx?: Ctx): Promise<void> {
    const validation = this.validate(from, to, ctx);
    if (!validation.valid) {
      throw new Error(`State Machine Error: ${validation.reason}`);
    }

    const availableTransitions = this.config.transitions[from];
    const transition = availableTransitions.find(t => 
      (Array.isArray(t.to) ? t.to : [t.to]).includes(to)
    );

    if (transition?.onTransition) {
      await transition.onTransition(ctx as Ctx);
    }
  }
}
