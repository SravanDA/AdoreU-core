import React from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";

export type PeriodOption = { label: string; points?: number };

export function PeriodSelect({ value, options, onChange, accentText }: any) {
  return (
    <Select value={value} onValueChange={(val) => {
      const option = options.find((o: any) => o.label === val);
      if (option) onChange(option);
    }}>
      <SelectTrigger className="h-7 text-xs" style={{ color: accentText }}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {options.map((opt: any) => (
          <SelectItem key={opt.label} value={opt.label}>{opt.label}</SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

export function ViewToggle({ value, onChange }: any) {
  return (
    <Button 
      variant="outline" 
      size="sm" 
      className="h-7 text-xs px-2"
      onClick={() => onChange(value === 'curve' ? 'bar' : 'curve')}
    >
      {value === 'curve' ? 'Show Bar' : 'Show Curve'}
    </Button>
  );
}
