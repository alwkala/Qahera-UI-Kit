import React from 'react';

export interface WatermarkProps extends React.HTMLAttributes<HTMLDivElement> {
  position?: 'center' | 'top-start' | 'bottom-end';
  spin?: boolean;
}

export const Watermark: React.FC<WatermarkProps> = ({
  position = 'center',
  spin = false,
  className = '',
  children,
  ...rest
}) => {
  const posClass = ` qhr-watermark--${position}`;
  const spinClass = spin ? ' qhr-watermark--spin' : '';

  return (
    <div
      className={`qhr-watermark${posClass}${spinClass}${className ? ` ${className}` : ''}`}
      role="presentation"
      aria-hidden="true"
      {...rest}
    >
      {children || (
        <svg className="qhr-watermark-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1}>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 3v18M3 12h18" />
        </svg>
      )}
    </div>
  );
};
