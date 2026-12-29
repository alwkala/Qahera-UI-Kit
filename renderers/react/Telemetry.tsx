import React from 'react';

export interface TelemetryItem {
  value: React.ReactNode;
  label: React.ReactNode;
  meta?: React.ReactNode;
}

export interface TelemetryProps extends React.HTMLAttributes<HTMLElement> {
  variant?: 'default' | 'pillars';
  items?: TelemetryItem[];
}

export const Telemetry: React.FC<TelemetryProps> = ({
  variant = 'default',
  items = [],
  className = '',
  children,
  ...rest
}) => {
  const variantClass = variant !== 'default' ? ` qhr-telemetry--${variant}` : '';

  return (
    <section
      className={`qhr-telemetry${variantClass}${className ? ` ${className}` : ''}`}
      role="region"
      aria-label={rest['aria-label'] || 'Telemetry data and statistical metrics'}
      {...rest}
    >
      {items.map((item, idx) => (
        <div key={idx} className="qhr-telemetry-item">
          <div className="qhr-telemetry-value">{item.value}</div>
          <div className="qhr-telemetry-label">{item.label}</div>
          {item.meta && <div className="qhr-telemetry-meta">{item.meta}</div>}
        </div>
      ))}
      {children}
    </section>
  );
};
