export interface RawSignal {
  source: string;
  metric: string;
  value: number;
}

export interface TranslatedDirective {
  originalSignal: RawSignal;
  actionText: string;
  canRender: boolean;
}

export class IntelligenceVisibilityEngine {
  /**
   * Translates raw data into a directive. 
   * If a raw score cannot be converted into an action, it is suppressed (canRender = false).
   */
  static translate(signal: RawSignal): TranslatedDirective {
    let actionText = '';
    let canRender = false;

    // Translation logic
    if (signal.metric === 'churn_risk' && signal.value > 80) {
      actionText = 'Offer Comp Treatment (Recovery)';
      canRender = true;
    } else if (signal.metric === 'utilization' && signal.value > 105) {
      actionText = 'Block Quick sales for Next 2 Hours';
      canRender = true;
    } else if (signal.metric === 'visit_frequency' && signal.value < 30) {
      actionText = 'Pitch Gold Membership Upgrade';
      canRender = true;
    }

    return {
      originalSignal: signal,
      actionText,
      canRender
    };
  }

  /**
   * Bulk filters raw signals, dropping anything that cannot be actionable.
   */
  static filterAndTranslate(signals: RawSignal[]): TranslatedDirective[] {
    return signals
      .map(s => this.translate(s))
      .filter(directive => directive.canRender);
  }
}
