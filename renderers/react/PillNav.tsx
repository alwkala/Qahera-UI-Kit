import React from 'react';

export interface PillNavItem {
  label: React.ReactNode;
  href?: string;
  active?: boolean;
}

export interface PillNavProps extends React.HTMLAttributes<HTMLElement> {
  items: PillNavItem[];
}

export const PillNav: React.FC<PillNavProps> = ({
  items,
  className = '',
  ...rest
}) => (
  <nav className={`qhr-pill-nav${className ? ` ${className}` : ''}`} aria-label={rest['aria-label'] || 'View switcher'} {...rest}>
    {items.map((item, idx) =>
      item.href ? (
        <a
          key={idx}
          href={item.href}
          className={`qhr-pill-nav__item${item.active ? ' is-active' : ''}`}
          aria-current={item.active ? 'page' : undefined}
        >
          {item.label}
        </a>
      ) : (
        <button
          key={idx}
          type="button"
          className={`qhr-pill-nav__item${item.active ? ' is-active' : ''}`}
          aria-current={item.active ? 'page' : undefined}
        >
          {item.label}
        </button>
      )
    )}
  </nav>
);
