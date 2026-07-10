'use client';

import React, { createContext, useContext, useState } from 'react';
import { WorkspaceMode, WorkspaceContextProps } from '../types';

const WorkspaceContext = createContext<WorkspaceContextProps | undefined>(undefined);

export const WorkspaceModeController: React.FC<{
  customerId: string;
  initialMode?: WorkspaceMode;
  children: React.ReactNode;
}> = ({ customerId, initialMode = 'arrival', children }) => {
  const [currentMode, setMode] = useState<WorkspaceMode>(initialMode);

  return (
    <WorkspaceContext.Provider value={{ customerId, currentMode, setMode }}>
      {children}
    </WorkspaceContext.Provider>
  );
};

export const useWorkspaceMode = () => {
  const context = useContext(WorkspaceContext);
  if (!context) {
    throw new Error('useWorkspaceMode must be used within a WorkspaceModeController');
  }
  return context;
};
