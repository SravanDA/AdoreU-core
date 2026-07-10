import { ActiveExperience } from './experience-mode.controller';

export interface ActionableDecision {
  id: string;
  title: string;
  priorityScore: number;
  [key: string]: any;
}

export class CognitiveLoadEnforcer {
  /**
   * Enforces the hard maximums on actionable decisions to prevent paralysis.
   * Prunes lower-priority actions if the limit is exceeded.
   */
  static enforce(decisions: ActionableDecision[], experience: ActiveExperience): ActionableDecision[] {
    const limit = experience.cognitiveLoadMax;
    
    if (decisions.length <= limit) {
      return decisions;
    }

    // Sort descending by priority, then slice to the enforced limit.
    return [...decisions]
      .sort((a, b) => b.priorityScore - a.priorityScore)
      .slice(0, limit);
  }
}
