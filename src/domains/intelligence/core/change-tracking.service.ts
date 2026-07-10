export interface FieldChange {
  field: string
  oldValue: any
  newValue: any
}

export class ChangeTrackingService {
  /**
   * Computes the field-level delta between old and new state.
   */
  static computeChanges<T extends Record<string, any>>(oldState: T, newState: Partial<T>): FieldChange[] {
    const changes: FieldChange[] = []
    
    for (const key in newState) {
      if (newState[key] !== undefined && oldState[key] !== newState[key]) {
        changes.push({
          field: key,
          oldValue: oldState[key],
          newValue: newState[key]
        })
      }
    }
    
    return changes
  }
}
