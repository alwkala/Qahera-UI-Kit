import React from 'react';

export interface TickerItem {
  text: React.ReactNode;
  meta?: React.ReactNode;
}

export interface TickerProps extends React.HTMLAttributes<HTMLElement> {
  items?: TickerItem[];
}

export const Ticker: React.FC<TickerProps> = ({
  items = [],
  className = '',
  children,
  ...rest
}) => {
  return (
    <section
      className={`qhr-ticker${className ? ` ${className}` : ''}`}
      role="region"
      aria-label={rest['aria-label'] || 'Continuous announcement ticker'}
      aria-live="off"
      {...rest}
    >
      <div className="qhr-ticker-wrap">
        <div className="qhr-ticker-track">
          {items.map((item, idx) => (
            <span key={idx} className="qhr-ticker-item">
              <span className="qhr-ticker-dot" aria-hidden="true" />
              <span>{item.text}</span>
              {item.meta && <span className="qhr-ticker-meta">{item.meta}</span>}
            </span>
          ))}
          {children}
        </div>
      </div>
    </section>
  );
};
