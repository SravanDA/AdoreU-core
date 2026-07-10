export type WorkspaceMode = 'arrival' | 'consultation' | 'service' | 'checkout' | 'manager_review' | 'relationship';

export interface WorkspaceContextProps {
  customerId: string;
  currentMode: WorkspaceMode;
  setMode: (mode: WorkspaceMode) => void;
}
