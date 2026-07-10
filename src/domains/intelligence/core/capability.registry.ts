import { ExecutionResult } from "../types/pipeline.types";

export interface Capability {
  domain: string;
  intents: string[];
  execute: (workspaceId: string, intent: string, payload: any) => Promise<ExecutionResult>;
}

class CapabilityRegistryImpl {
  private capabilities = new Map<string, Capability>();
  
  register(capability: Capability) {
    if (this.capabilities.has(capability.domain)) {
      throw new Error(`Capability domain ${capability.domain} is already registered.`);
    }
    this.capabilities.set(capability.domain, capability);
  }
  
  getDomains(): string[] {
    return Array.from(this.capabilities.keys());
  }

  async dispatch(workspaceId: string, domain: string, intent: string, payload: any): Promise<ExecutionResult> {
    const cap = this.capabilities.get(domain);
    if (!cap) {
      return { success: false, message: `Capability domain not found: ${domain}` };
    }
    if (!cap.intents.includes(intent)) {
      return { success: false, message: `Intent ${intent} not supported by domain ${domain}` };
    }
    
    try {
      return await cap.execute(workspaceId, intent, payload);
    } catch (error: any) {
      console.error(`[CapabilityRegistry] Execution failed for ${domain}.${intent}:`, error);
      return { success: false, message: error.message || "Execution failed" };
    }
  }
}

export const capabilityRegistry = new CapabilityRegistryImpl();
