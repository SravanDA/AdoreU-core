'use client';

import React from 'react';
import { CustomerDossier } from '../../services/workspace-aggregator.service';

export const CustomerDNARadar: React.FC<{ lifecycle: CustomerDossier['lifecycle'] }> = ({ lifecycle }) => {
  // A raw SVG radar chart to maintain absolute control over the luxury aesthetic.
  // Data points: Trust, Engagement, Spend, Retention, Journey, Memory
  
  const size = 200;
  const center = size / 2;
  const radius = (size / 2) - 20;
  const numAxes = 6;
  const angleStep = (Math.PI * 2) / numAxes;

  const data = [
    lifecycle.trustScore,
    lifecycle.engagementScore,
    lifecycle.spendScore,
    lifecycle.retentionScore,
    lifecycle.journeyScore,
    lifecycle.memoryScore
  ];

  const labels = ['Trust', 'Engage', 'Spend', 'Retain', 'Journey', 'Memory'];

  const getPoint = (value: number, index: number) => {
    const angle = index * angleStep - Math.PI / 2; // start at top
    const r = (value / 100) * radius;
    return {
      x: center + r * Math.cos(angle),
      y: center + r * Math.sin(angle)
    };
  };

  const polygonPoints = data.map((val, i) => {
    const p = getPoint(val, i);
    return `${p.x},${p.y}`;
  }).join(' ');

  return (
    <div className="bg-white rounded-[24px] p-6 border border-adu-border shadow-sm flex flex-col items-center">
      <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-widest self-start mb-4">Guest</h3>
      
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size}>
          {/* Background Web */}
          {[20, 40, 60, 80, 100].map((level) => {
            const r = (level / 100) * radius;
            const points = Array.from({ length: numAxes }).map((_, i) => {
              const angle = i * angleStep - Math.PI / 2;
              return `${center + r * Math.cos(angle)},${center + r * Math.sin(angle)}`;
            }).join(' ');
            return <polygon key={level} points={points} fill="none" stroke="#f1f5f9" strokeWidth="1" />;
          })}

          {/* Axes Lines */}
          {Array.from({ length: numAxes }).map((_, i) => {
             const angle = i * angleStep - Math.PI / 2;
             return (
               <line 
                 key={i} x1={center} y1={center} 
                 x2={center + radius * Math.cos(angle)} 
                 y2={center + radius * Math.sin(angle)} 
                 stroke="#e2e8f0" strokeWidth="1" 
               />
             );
          })}

          {/* Data Polygon */}
          <polygon 
            points={polygonPoints} 
            fill="rgba(16, 185, 129, 0.1)" 
            stroke="#10b981" 
            strokeWidth="2" 
            strokeLinejoin="round" 
          />

          {/* Data Points */}
          {data.map((val, i) => {
            const p = getPoint(val, i);
            return <circle key={i} cx={p.x} cy={p.y} r="3" fill="#10b981" />;
          })}
        </svg>

        {/* Labels Overlay */}
        {labels.map((label, i) => {
          const angle = i * angleStep - Math.PI / 2;
          // Push labels out slightly further than the radius
          const labelR = radius + 15;
          const x = center + labelR * Math.cos(angle);
          const y = center + labelR * Math.sin(angle);
          
          return (
            <div 
              key={i}
              className="absolute text-micro font-semibold text-slate-500 uppercase tracking-wider transform -translate-x-1/2 -translate-y-1/2"
              style={{ left: x, top: y }}
            >
              {label}
            </div>
          );
        })}
      </div>
    </div>
  );
};
