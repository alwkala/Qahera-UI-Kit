import React from 'react';

export interface ApprovalCardProps extends Omit<React.HTMLAttributes<HTMLElement>, 'title'> {
  title: React.ReactNode;
  badge?: React.ReactNode;
  meta?: React.ReactNode;
  actions?: React.ReactNode;
  tone?: 'neutral' | 'info' | 'success' | 'warning' | 'danger';
}

export const ApprovalCard: React.FC<ApprovalCardProps> = ({
  title,
  badge,
  meta,
  actions,
  tone = 'warning',
  className = '',
  children,
  ...rest
}) => (
  <article className={`qhr-approval-card${className ? ` ${className}` : ''}`} data-tone={tone} aria-label={rest['aria-label'] || 'Approval request'} {...rest}>
    <div className="qhr-approval-card__header">
      <h3 className="qhr-approval-card__title">{title}</h3>
      {badge}
    </div>
    {children && <div className="qhr-approval-card__body">{children}</div>}
    {meta && <div className="qhr-approval-card__meta">{meta}</div>}
    {actions && <div className="qhr-approval-card__actions">{actions}</div>}
  </article>
);
