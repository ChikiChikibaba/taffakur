import React, { useState } from 'react';

interface LinePoint {
  label: string;
  value: number;
  secondaryValue?: number;
}

export const PerformanceLineChart: React.FC<{
  data: LinePoint[];
  primaryLabel: string;
  secondaryLabel?: string;
  min?: number;
  max?: number;
}> = ({ data, primaryLabel, secondaryLabel, min = 3.5, max = 5.0 }) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const width = 520;
  const height = 200;
  const padL = 38;
  const padR = 20;
  const padT = 18;
  const padB = 30;
  const chartW = width - padL - padR;
  const chartH = height - padT - padB;

  const getX = (idx: number) =>
    data.length <= 1 ? padL + chartW / 2 : padL + (idx / (data.length - 1)) * chartW;
  const getY = (val: number) =>
    padT + chartH - ((val - min) / (max - min)) * chartH;

  const primaryPath = data
    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${getX(i).toFixed(1)} ${getY(pt.value).toFixed(1)}`)
    .join(' ');

  const secondaryPath =
    secondaryLabel && data.every((d) => typeof d.secondaryValue === 'number')
      ? data
          .map(
            (pt, i) =>
              `${i === 0 ? 'M' : 'L'} ${getX(i).toFixed(1)} ${getY(pt.secondaryValue!).toFixed(1)}`
          )
          .join(' ')
      : '';

  const ticks = [3.5, 4.0, 4.5, 5.0];

  return (
    <div className="w-full">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-3 text-xs">
        <div className="flex items-center gap-4">
          <span className="inline-flex items-center gap-1.5 text-[#202020] dark:text-[#E5E5E5] font-medium">
            <span className="w-3 h-0.5 bg-[#E50914] inline-block" />
            {primaryLabel}
          </span>
          {secondaryLabel && (
            <span className="inline-flex items-center gap-1.5 text-[#777777] dark:text-[#A3A3A3]">
              <span className="w-3 h-0.5 bg-[#888888] inline-block border-t border-dashed" />
              {secondaryLabel}
            </span>
          )}
        </div>
        {hoveredIdx !== null && data[hoveredIdx] && (
          <span className="font-mono text-xs tabular-nums text-[#101010] dark:text-white">
            {data[hoveredIdx].label}: {data[hoveredIdx].value.toFixed(2)}
            {data[hoveredIdx].secondaryValue !== undefined
              ? ` / ${data[hoveredIdx].secondaryValue!.toFixed(2)}`
              : ''}
          </span>
        )}
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto overflow-visible"
        role="img"
        aria-label={primaryLabel}
      >
        {ticks.map((tick) => {
          const y = getY(tick);
          return (
            <g key={tick}>
              <line
                x1={padL}
                y1={y}
                x2={width - padR}
                y2={y}
                className="stroke-[#EAEAEA] dark:stroke-[#2A2A2A]"
                strokeWidth="1"
              />
              <text
                x={padL - 8}
                y={y + 4}
                textAnchor="end"
                className="fill-[#777777] dark:fill-[#888888] text-[10px] font-mono tabular-nums"
              >
                {tick.toFixed(1)}
              </text>
            </g>
          );
        })}

        {secondaryPath && (
          <path
            d={secondaryPath}
            fill="none"
            stroke="#888888"
            strokeWidth="2"
            strokeDasharray="4 4"
          />
        )}

        <path d={primaryPath} fill="none" stroke="#E50914" strokeWidth="2.5" />

        {data.map((pt, idx) => {
          const cx = getX(idx);
          const cy = getY(pt.value);
          const isHovered = hoveredIdx === idx;
          return (
            <g
              key={pt.label}
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
              className="cursor-pointer"
            >
              <text
                x={cx}
                y={height - 8}
                textAnchor="middle"
                className="fill-[#777777] dark:fill-[#999999] text-[11px]"
              >
                {pt.label}
              </text>
              {pt.secondaryValue !== undefined && (
                <circle cx={cx} cy={getY(pt.secondaryValue)} r="3.5" fill="#888888" />
              )}
              <circle
                cx={cx}
                cy={cy}
                r={isHovered ? 6 : 4.5}
                fill="#E50914"
                className="stroke-white dark:stroke-[#181818]"
                strokeWidth="2"
              />
              <text
                x={cx}
                y={cy - 10}
                textAnchor="middle"
                className="fill-[#101010] dark:fill-white text-[11px] font-mono font-semibold tabular-nums"
              >
                {pt.value.toFixed(2)}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};

export const SubjectBarChart: React.FC<{
  items: { label: string; value: number; max?: number }[];
}> = ({ items }) => {
  return (
    <div className="space-y-3">
      {items.map((item) => {
        const pct = Math.min(100, Math.max(0, item.value));
        return (
          <div key={item.label} className="space-y-1">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-[#202020] dark:text-[#E5E5E5] truncate pr-2">
                {item.label}
              </span>
              <span className="font-mono font-semibold tabular-nums text-[#101010] dark:text-white shrink-0">
                {item.value}%
              </span>
            </div>
            <div className="h-2 w-full rounded-sm bg-[#EFEFEF] dark:bg-[#262626] overflow-hidden">
              <div
                className="h-full rounded-sm bg-[#E50914] transition-all duration-300"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
};

export const AttendanceDonutChart: React.FC<{
  present: number;
  late: number;
  absent: number;
  excused: number;
  labels: { present: string; late: string; absent: string; excused: string };
}> = ({ present, late, absent, excused, labels }) => {
  const total = Math.max(1, present + late + absent + excused);
  const rate = Math.round(((present + late * 0.5) / total) * 1000) / 10;

  const r = 46;
  const c = 2 * Math.PI * r;
  const segments = [
    { key: 'present', value: present, color: '#16A34A', label: labels.present },
    { key: 'late', value: late, color: '#D97706', label: labels.late },
    { key: 'excused', value: excused, color: '#52525B', label: labels.excused },
    { key: 'absent', value: absent, color: '#E50914', label: labels.absent },
  ];

  let cumulative = 0;

  return (
    <div className="flex flex-col sm:flex-row items-center gap-6">
      <div className="relative w-32 h-32 shrink-0">
        <svg viewBox="0 0 120 120" className="w-full h-full -rotate-90">
          <circle
            cx="60"
            cy="60"
            r={r}
            fill="none"
            strokeWidth="12"
            className="stroke-[#EAEAEA] dark:stroke-[#2A2A2A]"
          />
          {segments.map((seg) => {
            if (seg.value === 0) return null;
            const dash = (seg.value / total) * c;
            const offset = -cumulative;
            cumulative += dash;
            return (
              <circle
                key={seg.key}
                cx="60"
                cy="60"
                r={r}
                fill="none"
                stroke={seg.color}
                strokeWidth="12"
                strokeDasharray={`${dash} ${c}`}
                strokeDashoffset={offset}
              />
            );
          })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-display text-xl font-bold tabular-nums text-[#101010] dark:text-white">
            {rate}%
          </span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-x-6 gap-y-2.5 w-full">
        {segments.map((seg) => (
          <div key={seg.key} className="flex items-center justify-between gap-2 text-xs">
            <span className="inline-flex items-center gap-2 text-[#444444] dark:text-[#CCCCCC]">
              <span
                className="w-2.5 h-2.5 rounded-xs shrink-0"
                style={{ backgroundColor: seg.color }}
              />
              {seg.label}
            </span>
            <span className="font-mono font-semibold tabular-nums text-[#101010] dark:text-white">
              {seg.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};
