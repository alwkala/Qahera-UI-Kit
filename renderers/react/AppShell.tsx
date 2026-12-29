import React from 'react';

export interface AppShellProps extends React.HTMLAttributes<HTMLDivElement> {
  sidebar?: React.ReactNode;
  header?: React.ReactNode;
  inspector?: React.ReactNode;
  collapsed?: boolean;
}

export const AppShell: React.FC<AppShellProps> = ({
  sidebar,
  header,
  inspector,
  collapsed = false,
  className = '',
  children,
  ...rest
}) => {
  const classes = [
    'qhr-app-shell',
    inspector ? 'qhr-app-shell--with-inspector' : '',
    collapsed ? 'qhr-app-shell--collapsed' : '',
    className,
  ].filter(Boolean).join(' ');

  return (
    <div className={classes} {...rest}>
      {sidebar && <div className="qhr-app-shell__sidebar">{sidebar}</div>}
      {header && <header className="qhr-app-shell__header">{header}</header>}
      <main className="qhr-app-shell__main">{children}</main>
      {inspector && <div className="qhr-app-shell__inspector">{inspector}</div>}
    </div>
  );
};
