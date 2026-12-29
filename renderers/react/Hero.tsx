import React from 'react';

export interface HeroProps extends Omit<React.HTMLAttributes<HTMLElement>, 'title'> {
  variant?: 'default' | 'centered' | 'cinematic';
  title?: React.ReactNode;
  lead?: React.ReactNode;
  actions?: React.ReactNode;
  art?: React.ReactNode;
  eyebrow?: React.ReactNode;
}

export const Hero: React.FC<HeroProps> = ({
  variant = 'default',
  title,
  lead,
  actions,
  art,
  eyebrow,
  className = '',
  children,
  ...rest
}) => {
  const variantClass = variant !== 'default' ? ` qhr-hero--${variant}` : '';

  if (variant === 'cinematic') {
    return (
      <section
        className={`qhr-hero qhr-hero--cinematic${className ? ` ${className}` : ''}`}
        role="region"
        aria-label={rest['aria-label'] || 'Hero section'}
        {...rest}
      >
        {art && <div className="qhr-hero-canvas">{art}</div>}
        <div className="qhr-hero-scrim" aria-hidden="true" />
        <div className="qhr-hero-grid">
          <div className="qhr-hero-focal-void" aria-hidden="true" />
          <div className="qhr-hero-dossier">
            {eyebrow}
            {title && <h1 className="qhr-hero-title">{title}</h1>}
            {lead && <p className="qhr-hero-lead">{lead}</p>}
            {actions && <div className="qhr-hero-actions">{actions}</div>}
            {children}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      className={`qhr-hero${variantClass}${className ? ` ${className}` : ''}`}
      role="region"
      aria-label={rest['aria-label'] || 'Hero section'}
      {...rest}
    >
      <div className="qhr-hero-container">
        <div className="qhr-hero-content">
          {eyebrow}
          {title && <h1 className="qhr-hero-title">{title}</h1>}
          {lead && <p className="qhr-hero-lead">{lead}</p>}
          {actions && <div className="qhr-hero-actions">{actions}</div>}
          {children}
        </div>
        {art && <div className="qhr-hero-art">{art}</div>}
      </div>
    </section>
  );
};
