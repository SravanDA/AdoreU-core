export type AdoreRole = 'receptionist' | 'stylist' | 'manager' | 'owner';

export type ExperienceContext = 
  | 'arrival' | 'booking' | 'checkout' | 'exception' // Receptionist Contexts
  | 'consultation' | 'formula' | 'service' // Stylist Contexts
  | 'operations' | 'recovery' | 'approvals' // Manager Contexts
  | 'daily_brief' | 'investigation' | 'growth'; // Owner Contexts

export interface ActiveExperience {
  role: AdoreRole;
  context: ExperienceContext;
  cognitiveLoadMax: number;
}

export class ExperienceModeController {
  
  /**
   * Resolves the Active Experience based on role and current app context.
   */
  static getActiveExperience(role: AdoreRole, currentPath: string): ActiveExperience {
    
    const context: ExperienceContext = this.inferContextFromPath(role, currentPath);
    const cognitiveLoadMax = this.getBaseCognitiveLoad(role);

    return {
      role,
      context,
      cognitiveLoadMax
    };
  }

  private static getBaseCognitiveLoad(role: AdoreRole): number {
    switch (role) {
      case 'receptionist': return 5;
      case 'stylist': return 3;
      case 'manager': return 8;
      case 'owner': return 7;
      default: return 5;
    }
  }

  private static inferContextFromPath(role: AdoreRole, path: string): ExperienceContext {
    // Mock inference. In production, this matches Next.js route segments.
    if (role === 'stylist') {
      if (path.includes('consultation')) return 'consultation';
      if (path.includes('formula')) return 'formula';
      return 'service';
    }
    
    if (role === 'receptionist') {
      if (path.includes('checkout')) return 'checkout';
      if (path.includes('booking')) return 'booking';
      return 'arrival';
    }

    if (role === 'manager') {
      if (path.includes('approvals')) return 'approvals';
      if (path.includes('recovery')) return 'recovery';
      return 'operations';
    }

    if (role === 'owner') {
      if (path.includes('growth')) return 'growth';
      if (path.includes('investigation')) return 'investigation';
      return 'daily_brief';
    }

    return 'daily_brief'; // Default fallback
  }
}
