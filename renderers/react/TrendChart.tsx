import React from 'react';

export interface TrendPoint {
  label: string;
  value: number;
}

export interface TrendChartProps extends React.HTMLAttributes<HTMLElement> {
  title: string;
  summary: string;
  points: TrendPoint[];
  showTable?: boolean;
  tone?: 'neutral' | 'info' | 'success' | 'warning' | 'danger';
}

export const TrendChart: React.FC<TrendChartProps> = ({
  title,
  summary,
  points,
  showTable = false,
  tone = 'info',
  className = '',
  ...rest
}) => {
  const vals = points.map((p) => p.value);
  const min = vals.length ? Math.min(...vals) : 0;
  const max = vals.length ? Math.max(...vals) : 1;
  const range = max - min || 1;
  const coords = points.map((p, i) => {
    const x = points.length > 1 ? (i / (points.length - 1)) * 100 : 50;
    const y = 90 - ((p.value - min) / range) * 80;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(' ');

  return (
    <figure className={`qhr-trend-chart${className ? ` ${className}` : ''}`} data-tone={tone} aria-label={title} {...rest}>
      <div className="qhr-trend-chart__header">
        <h3 className="qhr-trend-chart__title">{title}</h3>
      </div>
      <figcaption className="qhr-trend-chart__summary">{summary}</figcaption>
      <svg className="qhr-trend-chart__svg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <polyline fill="none" stroke="currentColor" strokeWidth="2.5" points={coords} />
      </svg>
      <table className={showTable ? 'qhr-trend-chart__table' : 'sr-only'}>
        <thead>
          <tr><th>الفترة</th><th>القيمة</th></tr>
        </thead>
        <tbody>
          {points.map((pt, idx) => (
            <tr key={idx}><td>{pt.label}</td><td>{pt.value}</td></tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
};
