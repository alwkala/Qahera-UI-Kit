import React from 'react';

export interface SidebarNavItem {
  label: React.ReactNode;
  href: string;
  active?: boolean;
  badge?: React.ReactNode;
}

export interface SidebarNavGroup {
  label?: string;
  items: SidebarNavItem[];
}

export interface SidebarNavProps extends React.HTMLAttributes<HTMLElement> {
  brand?: React.ReactNode;
  groups?: SidebarNavGroup[];
  footer?: React.ReactNode;
}

export const SidebarNav: React.FC<SidebarNavProps> = ({
  brand,
  groups = [],
  footer,
  className = '',
  ...rest
}) => (
  <nav className={`qhr-sidebar-nav${className ? ` ${className}` : ''}`} aria-label={rest['aria-label'] || 'Workspace navigation'} {...rest}>
    {brand && <div className="qhr-sidebar-nav__brand">{brand}</div>}
    {groups.map((group, gi) => (
      <div key={gi} className="qhr-sidebar-nav__group">
        {group.label && <div className="qhr-sidebar-nav__label">{group.label}</div>}
        <ul className="qhr-sidebar-nav__list">
          {group.items.map((item, ii) => (
            <li key={ii}>
              <a
                href={item.href}
                className={`qhr-sidebar-nav__item${item.active ? ' is-active' : ''}`}
                aria-current={item.active ? 'page' : undefined}
              >
                <span>{item.label}</span>
                {item.badge}
              </a>
            </li>
          ))}
        </ul>
      </div>
    ))}
    {footer && <div className="qhr-sidebar-nav__footer">{footer}</div>}
  </nav>
);
