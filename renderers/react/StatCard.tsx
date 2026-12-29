import React from 'react';

export interface StatCardProps extends React.HTMLAttributes<HTMLElement> {
  label: React.ReactNode;
  value: React.ReactNode;
  delta?: React.ReactNode;
  meta?: React.ReactNode;
  layout?: 'default' | 'hero' | 'mini';
  surface?: 'default' | 'elevated' | 'dark';
  tone?: 'neutral' | 'info' | 'success' | 'warning' | 'danger';
}

export const StatCard: React.FC<StatCardProps> = ({
  label,
  value,
  delta,
  meta,
  layout = 'default',
  surface = 'default',
  tone = 'neutral',
  className = '',
  ...rest
}) => {
  const classes = [
    'qhr-stat-card',
    layout !== 'default' ? `qhr-stat-card--${layout}` : '',
    surface === 'dark' ? 'qhr-stat-card--dark' : '',
    className,
  ].filter(Boolean).join(' ');

  return (
    <section className={classes} role="region" aria-label={rest['aria-label'] || 'Key metric'} data-tone={tone} {...rest}>
      <div className="qhr-stat-card__label">{label}</div>
      <div className="qhr-stat-card__value">{value}</div>
      {delta && <div className="qhr-stat-card__delta">{delta}</div>}
      {meta && <div className="qhr-stat-card__meta">{meta}</div>}
    </section>
  );
};
