import React from 'react';

export type ChartSeries = { name: string; data: any[]; color?: string };
export type ChartView = 'curve' | 'bar';
export type MetricAccent = 'emerald' | 'rose' | 'neutral';
export type MetricSeries = { name: string; data: any[]; accent?: MetricAccent };
export type SeriesPoint = { date: string; value: number };

export const ACCENTS = {
  emerald: { stroke: 'var(--adu-positive)', text: 'var(--adu-positive)' },
  rose: { stroke: 'var(--adu-critical)', text: 'var(--adu-critical)' },
  neutral: { stroke: 'var(--muted-foreground)', text: 'var(--muted-foreground)' }
};

export const SERIES_COLORS = ['var(--primary)', 'var(--primary)', 'var(--adu-rose)'];

export function formatCompact(n: number) {
  return Intl.NumberFormat('en-US', { notation: "compact", maximumFractionDigits: 1 }).format(n);
}

export function MetricChart(props: any) {
  return <div className="w-full h-full bg-muted/20 flex items-end justify-center pb-4 text-xs text-muted-foreground font-mono">Chart Placeholder</div>;
}
