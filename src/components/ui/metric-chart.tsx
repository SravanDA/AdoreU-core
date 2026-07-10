import React from 'react';

export type ChartSeries = { name: string; data: any[]; color?: string };
export type ChartView = 'curve' | 'bar';
export type MetricAccent = 'emerald' | 'rose' | 'neutral';
export type MetricSeries = { name: string; data: any[]; accent?: MetricAccent };
export type SeriesPoint = { date: string; value: number };

export const ACCENTS = {
  emerald: { stroke: '#10b981', text: '#059669' },
  rose: { stroke: '#f43f5e', text: '#e11d48' },
  neutral: { stroke: '#64748b', text: '#475569' }
};

export const SERIES_COLORS = ['#3b82f6', '#8b5cf6', '#ec4899'];

export function formatCompact(n: number) {
  return Intl.NumberFormat('en-US', { notation: "compact", maximumFractionDigits: 1 }).format(n);
}

export function MetricChart(props: any) {
  return <div className="w-full h-full bg-muted/20 flex items-end justify-center pb-4 text-xs text-muted-foreground font-mono">Chart Placeholder</div>;
}
