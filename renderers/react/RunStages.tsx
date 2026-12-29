import React from 'react';

export interface RunStageItem {
  label: string;
  status: 'completed' | 'running' | 'pending' | 'failed';
  statusLabel?: string;
}

export interface RunStagesProps extends React.HTMLAttributes<HTMLDivElement> {
  stages: RunStageItem[];
  label?: string;
  tone?: 'neutral' | 'info' | 'success' | 'warning' | 'danger';
}

const DEFAULT_LABELS: Record<RunStageItem['status'], string> = {
  completed: 'مكتمل',
  running: 'قيد التشغيل',
  pending: 'بالانتظار',
  failed: 'فشل',
};

export const RunStages: React.FC<RunStagesProps> = ({
  stages,
  label = 'Execution stages',
  tone = 'info',
  className = '',
  ...rest
}) => {
  const completed = stages.filter((s) => s.status === 'completed').length;
  const total = stages.length || 1;
  const pct = Math.round((completed / total) * 100);

  return (
    <div
      className={`qhr-run-stages${className ? ` ${className}` : ''}`}
      role="progressbar"
      aria-label={label}
      aria-valuenow={completed}
      aria-valuemin={0}
      aria-valuemax={total}
      aria-valuetext={`${completed} of ${total} stages completed (${pct}%)`}
      data-tone={tone}
      {...rest}
    >
      <ol className="qhr-run-stages__list">
        {stages.map((stage, idx) => (
          <li key={idx} className="qhr-run-stages__stage" data-status={stage.status}>
            <span>{stage.label}</span>
            <span className="qhr-run-stages__status">{stage.statusLabel || DEFAULT_LABELS[stage.status]}</span>
          </li>
        ))}
      </ol>
    </div>
  );
};
