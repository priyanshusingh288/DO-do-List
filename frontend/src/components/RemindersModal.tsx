import { Bell, Check, Clock, X } from 'lucide-react';
import type { Task } from '../types/task';
import { formatReminderTime, formatTimeRange } from '../utils/dateUtils';
import { sortTasksByStart } from '../utils/taskColors';

interface RemindersModalProps {
  isOpen: boolean;
  onClose: () => void;
  tasks: Task[];
  onToggleTask: (taskId: number) => void;
  onEditTask: (task: Task) => void;
}

export const RemindersModal = ({
  isOpen,
  onClose,
  tasks,
  onToggleTask,
  onEditTask,
}: RemindersModalProps) => {
  if (!isOpen) return null;

  const reminderTasks = sortTasksByStart(tasks.filter((t) => !!t.remind));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 select-none">
      <div
        className="fixed inset-0 bg-ink/35"
        onClick={onClose}
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="reminders-modal-title"
        className="relative w-full max-w-lg bg-canvas rounded-[20px] border border-hairline shadow-[0_24px_60px_rgba(25,19,13,0.18)] p-6 z-10 max-h-[92vh] flex flex-col"
      >
        <div className="flex items-center justify-between pb-3 border-b border-hairline">
          <div className="flex items-center gap-2.5">
            <Bell className="w-4 h-4 text-accent-text" />
            <h2 id="reminders-modal-title" className="text-[17px] font-semibold text-ink">
              Scheduled Reminders
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close reminders modal"
            className="w-8 h-8 rounded-full flex items-center justify-center text-ink/60 hover:text-ink hover:bg-muted transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto pt-4 space-y-2.5">
          {reminderTasks.length > 0 ? (
            reminderTasks.map((t) => {
              const reminderTime = formatReminderTime(t.remind);
              const schedule = formatTimeRange(t.start_time, t.end_time);

              return (
                <div
                  key={t.id}
                  className="p-3.5 rounded-[14px] bg-panel border border-hairline flex items-start justify-between gap-3"
                >
                  <div className="flex items-start gap-2.5 min-w-0 flex-1">
                    <button
                      type="button"
                      onClick={() => onToggleTask(t.id)}
                      aria-label={
                        t.is_completed
                          ? `Mark ${t.title} incomplete`
                          : `Mark ${t.title} complete`
                      }
                      className={`w-5 h-5 mt-0.5 rounded-full border flex items-center justify-center shrink-0 cursor-pointer ${
                        t.is_completed
                          ? 'bg-ink border-ink text-canvas'
                          : 'border-ink/30 bg-canvas'
                      }`}
                    >
                      {t.is_completed && <Check className="w-3 h-3 stroke-[2.5]" />}
                    </button>

                    <div className="min-w-0 flex-1">
                      <h3
                        className={`text-[14px] font-semibold leading-snug ${
                          t.is_completed ? 'line-through text-ink/45' : 'text-ink'
                        }`}
                      >
                        {t.title}
                      </h3>

                      <div className="flex flex-wrap items-center gap-2 mt-1.5">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-muted text-accent-text text-[11px] font-medium tabular-nums">
                          <Bell className="w-2.5 h-2.5" />
                          Alert at {reminderTime}
                        </span>

                        <span className="inline-flex items-center gap-1 text-[11px] text-ink/60 tabular-nums">
                          <Clock className="w-3 h-3" />
                          {schedule}
                        </span>
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onEditTask(t);
                    }}
                    className="text-[12px] font-semibold text-accent-text hover:underline shrink-0 cursor-pointer"
                  >
                    Edit
                  </button>
                </div>
              );
            })
          ) : (
            <div className="text-center py-8 px-4 bg-muted rounded-[14px] border border-hairline">
              <Bell className="w-5 h-5 text-accent-text mx-auto mb-2" />
              <p className="text-[14px] font-semibold text-ink">No Reminders Active</p>
            </div>
          )}
        </div>

        <div className="pt-3 mt-3 border-t border-hairline flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="h-9 px-5 rounded-full bg-ink text-canvas text-[13px] font-semibold hover:opacity-90 cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
