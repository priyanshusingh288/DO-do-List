import { Bell, Check, Trash2 } from 'lucide-react';
import type { Task } from '../types/task';
import { formatReminderTime, formatTimeRange } from '../utils/dateUtils';
import { getTaskBarColorClass } from '../utils/taskColors';

interface TaskRowProps {
  task: Task;
  onEdit: (task: Task) => void;
  onToggle: (taskId: number) => void;
  onDelete: (taskId: number) => void;
  variant?: 'desktop' | 'mobile';
}

export const TaskRow = ({
  task,
  onEdit,
  onToggle,
  onDelete,
  variant = 'desktop',
}: TaskRowProps) => {
  const timeRange = formatTimeRange(task.start_time, task.end_time);
  const reminderStr = formatReminderTime(task.remind);
  const barColor = getTaskBarColorClass(task.id);

  if (variant === 'mobile') {
    return (
      <div
        role="button"
        tabIndex={0}
        onClick={() => onEdit(task)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onEdit(task);
          }
        }}
        aria-label={`Edit task ${task.title}`}
        className="py-2.5 flex items-center gap-3 cursor-pointer"
      >
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggle(task.id);
          }}
          aria-label={
            task.is_completed
              ? `Mark ${task.title} incomplete`
              : `Mark ${task.title} complete`
          }
          aria-pressed={task.is_completed}
          className="min-w-[44px] min-h-[44px] -ml-2 flex items-center justify-center shrink-0 cursor-pointer"
        >
          <span
            className={`w-5 h-5 rounded-full border flex items-center justify-center ${
              task.is_completed
                ? 'bg-ink border-ink text-canvas'
                : 'border-ink/35 bg-canvas'
            }`}
          >
            {task.is_completed && <Check className="w-3 h-3 stroke-[2.5]" />}
          </span>
        </button>

        <span
          aria-hidden="true"
          className={`w-1 h-8 rounded-full shrink-0 ${barColor}`}
        />

        <div className="min-w-0 flex-1">
          <p
            className={`text-[14px] font-semibold truncate ${
              task.is_completed ? 'line-through text-ink/45' : 'text-ink'
            }`}
          >
            {task.title}
          </p>
          <div className="flex items-center gap-2 text-[12px] text-ink/60 tabular-nums mt-0.5">
            <span>{timeRange}</span>
            {reminderStr && (
              <span className="inline-flex items-center gap-0.5 text-accent-text">
                <Bell className="w-3 h-3" />
                {reminderStr}
              </span>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onDelete(task.id);
          }}
          aria-label={`Delete ${task.title}`}
          className="min-w-[44px] min-h-[44px] -mr-2 flex items-center justify-center text-ink/45 hover:text-ink shrink-0 cursor-pointer"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    );
  }

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => onEdit(task)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onEdit(task);
        }
      }}
      aria-label={`Edit task ${task.title}`}
      className="group py-3 first:pt-1 last:pb-1 px-2 -mx-2 rounded-[14px] hover:bg-panel/80 transition-colors flex items-stretch gap-3 cursor-pointer"
    >
      {/* Time range */}
      <div className="w-[104px] shrink-0 pt-1 text-[12px] font-medium text-ink/65 tabular-nums">
        {timeRange}
      </div>

      {/* 4px colour bar */}
      <div
        aria-hidden="true"
        className={`w-[4px] rounded-full shrink-0 ${barColor}`}
      />

      {/* Title + description */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <h3
            className={`text-[17px] font-semibold leading-snug truncate ${
              task.is_completed ? 'line-through text-ink/45' : 'text-ink'
            }`}
          >
            {task.title}
          </h3>
          {reminderStr && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-muted text-accent-text text-[11px] font-medium tabular-nums shrink-0">
              <Bell className="w-2.5 h-2.5" />
              {reminderStr}
            </span>
          )}
        </div>
        {task.note && (
          <p className="text-[13px] text-ink/65 line-clamp-2 mt-0.5">{task.note}</p>
        )}
      </div>

      {/* Actions */}
      <div className="flex items-center gap-1.5 shrink-0 self-center">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggle(task.id);
          }}
          aria-label={
            task.is_completed
              ? `Mark ${task.title} incomplete`
              : `Mark ${task.title} complete`
          }
          aria-pressed={task.is_completed}
          className={`w-7 h-7 rounded-full border flex items-center justify-center transition-colors cursor-pointer ${
            task.is_completed
              ? 'bg-ink border-ink text-canvas'
              : 'border-ink/25 bg-canvas text-transparent hover:border-ink hover:text-ink/40'
          }`}
        >
          <Check className="w-3.5 h-3.5 stroke-[2.5]" />
        </button>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onDelete(task.id);
          }}
          aria-label={`Delete ${task.title}`}
          className="w-7 h-7 rounded-full flex items-center justify-center text-ink/40 hover:text-ink hover:bg-muted transition-colors cursor-pointer"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
