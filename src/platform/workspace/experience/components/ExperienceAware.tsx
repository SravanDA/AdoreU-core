'use client';

import React from 'react';
import { AdoreRole } from '../services/experience-mode.controller';

interface ExperienceAwareProps {
  allowedRoles: AdoreRole[];
  currentRole: AdoreRole;
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

export const ExperienceAware: React.FC<ExperienceAwareProps> = ({ 
  allowedRoles, 
  currentRole, 
  children, 
  fallback = null 
}) => {
  if (allowedRoles.includes(currentRole)) {
    return <>{children}</>;
  }

  return <>{fallback}</>;
};
