import React from 'react';

export interface GaugeProps extends React.HTMLAttributes<HTMLDivElement> {
  label: string;
  value: number;
  min?: number;
  max?: number;
  unit?: string;
  tone?: 'neutral' | 'info' | 'success' | 'warning' | 'danger';
}

export const Gauge: React.FC<GaugeProps> = ({
  label,
  value,
  min = 0,
  max = 100,
  unit = '%',
  tone = 'info',
  className = '',
  ...rest
}) => {
  const clamped = Math.max(min, Math.min(max, value));
  const pct = max > min ? ((clamped - min) / (max - min)) * 100 : 0;
  const valueText = `${clamped}${unit} (${min}–${max})`;

  return (
    <div
      className={`qhr-gauge qhr-gauge--${tone}${className ? ` ${className}` : ''}`}
      role="meter"
      aria-label={label}
      aria-valuenow={clamped}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuetext={valueText}
      {...rest}
    >
      <div className="qhr-gauge__header">
        <span className="qhr-gauge__label">{label}</span>
        <span className="qhr-gauge__value">{clamped}{unit}</span>
      </div>
      <div className="qhr-gauge__track" aria-hidden="true">
        <div className="qhr-gauge__fill" style={{ inlineSize: `${pct}%` }} />
      </div>
      <span className="sr-only">{`${label}: ${valueText}`}</span>
    </div>
  );
};
