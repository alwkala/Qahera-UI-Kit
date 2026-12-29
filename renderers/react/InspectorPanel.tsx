import React from 'react';

export interface InspectorPanelProps extends Omit<React.HTMLAttributes<HTMLElement>, 'title'> {
  title?: React.ReactNode;
  headerActions?: React.ReactNode;
  footer?: React.ReactNode;
}

export const InspectorPanel: React.FC<InspectorPanelProps> = ({
  title,
  headerActions,
  footer,
  className = '',
  children,
  ...rest
}) => (
  <aside className={`qhr-inspector-panel${className ? ` ${className}` : ''}`} aria-label={rest['aria-label'] || 'Inspector panel'} {...rest}>
    {(title || headerActions) && (
      <div className="qhr-inspector-panel__header">
        {title && <h2 className="qhr-inspector-panel__title">{title}</h2>}
        {headerActions}
      </div>
    )}
    <div className="qhr-inspector-panel__body">{children}</div>
    {footer && <div className="qhr-inspector-panel__footer">{footer}</div>}
  </aside>
);
