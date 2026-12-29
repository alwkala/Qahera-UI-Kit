import React from 'react';

export interface BentoGridProps extends React.HTMLAttributes<HTMLElement> {
  label?: string;
}

export const BentoGrid: React.FC<BentoGridProps> = ({
  label = 'Dashboard grid',
  className = '',
  children,
  ...rest
}) => (
  <section className={`qhr-bento-grid${className ? ` ${className}` : ''}`} role="region" aria-label={label} {...rest}>
    {children}
  </section>
);

export interface BentoCellProps extends React.HTMLAttributes<HTMLDivElement> {
  span?: 3 | 4 | 6 | 8 | 9 | 12;
}

export const BentoCell: React.FC<BentoCellProps> = ({
  span = 12,
  className = '',
  children,
  ...rest
}) => (
  <div className={`qhr-bento-grid__cell qhr-bento-grid__cell--span-${span}${className ? ` ${className}` : ''}`} {...rest}>
    {children}
  </div>
);
