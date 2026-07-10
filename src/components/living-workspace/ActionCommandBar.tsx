'use client';

import React from 'react';

export interface ActionCommand {
  id: string;
  label: string;
  intent: 'primary' | 'secondary' | 'danger';
  onClick: () => void;
  disabled?: boolean;
}

export const ActionCommandBar: React.FC<{ commands: ActionCommand[] }> = ({ commands }) => {
  if (!commands || commands.length === 0) return null;

  return (
    <div className="mt-8 pt-6 border-t border-slate-100 flex flex-wrap gap-3">
      {commands.map(cmd => {
        let btnClass = 'px-6 py-3 font-bold rounded-[20px] transition-colors ';
        
        if (cmd.intent === 'primary') {
          btnClass += 'bg-slate-900 text-white hover:bg-slate-800 flex-1';
        } else if (cmd.intent === 'danger') {
          btnClass += 'bg-red-600 text-white hover:bg-red-700';
        } else {
          btnClass += 'bg-white text-slate-900 border border-slate-200 hover:bg-slate-50';
        }

        if (cmd.disabled) {
          btnClass += ' opacity-50 cursor-not-allowed';
        }

        return (
          <button 
            key={cmd.id} 
            onClick={cmd.onClick} 
            disabled={cmd.disabled}
            className={btnClass}
          >
            {cmd.label}
          </button>
        );
      })}
    </div>
  );
};
