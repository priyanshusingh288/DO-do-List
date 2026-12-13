import { useState } from 'react';
import { AlertCircle, Bell, Clock, FileText, X } from 'lucide-react';
import type { Task, TaskCreateInput, TaskUpdateInput } from '../types/task';
import {
  parseLocalInputToIso,
  toInputDateTimeLocal,
  validateSchedule,
} from '../utils/dateUtils';

interface TaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmitCreate?: (data: TaskCreateInput) => Promise<void>;
  onSubmitUpdate?: (taskId: number, data: TaskUpdateInput) => Promise<void>;
  initialTask?: Task | null;
  defaultDate?: Date;
}

function TaskModalForm({
  onClose,
  onSubmitCreate,
  onSubmitUpdate,
  initialTask,
  defaultDate,
}: Omit<TaskModalProps, 'isOpen'>) {
  const isEditing = Boolean(initialTask);

  const [title, setTitle] = useState(() => initialTask?.title || '');
  const [note, setNote] = useState(() => initialTask?.note || '');

  const [startTime, setStartTime] = useState(() => {
    if (initialTask?.start_time) {
      return toInputDateTimeLocal(new Date(initialTask.start_time));
    }
    const baseDate = defaultDate ? new Date(defaultDate) : new Date();
    const start = new Date(baseDate);
    start.setMinutes(Math.ceil(start.getMinutes() / 15) * 15, 0, 0);
    return toInputDateTimeLocal(start);
  });

  const [endTime, setEndTime] = useState(() => {
    if (initialTask?.end_time) {
      return toInputDateTimeLocal(new Date(initialTask.end_time));
    }
    const baseDate = defaultDate ? new Date(defaultDate) : new Date();
    const start = new Date(baseDate);
    start.setMinutes(Math.ceil(start.getMinutes() / 15) * 15, 0, 0);
    const end = new Date(start.getTime() + 45 * 60 * 1000);
    return toInputDateTimeLocal(end);
  });

  const [hasReminder, setHasReminder] = useState(() => Boolean(initialTask?.remind));

  const [remindTime, setRemindTime] = useState(() => {
    if (initialTask?.remind) {
      return toInputDateTimeLocal(new Date(initialTask.remind));
    }
    const baseDate = defaultDate ? new Date(defaultDate) : new Date();
    const start = new Date(baseDate);
    start.setMinutes(Math.ceil(start.getMinutes() / 15) * 15, 0, 0);
    const remind = new Date(start.getTime() - 15 * 60 * 1000);
    return toInputDateTimeLocal(remind);
  });

  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const applyDurationMinutes = (mins: number) => {
    if (!startTime) return;
    const start = new Date(startTime);
    const end = new Date(start.getTime() + mins * 60 * 1000);
    setEndTime(toInputDateTimeLocal(end));
  };

  const applyReminderOffset = (minsBefore: number) => {
    if (!startTime) return;
    const start = new Date(startTime);
    const remind = new Date(start.getTime() - minsBefore * 60 * 1000);
    setRemindTime(toInputDateTimeLocal(remind));
    setHasReminder(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!title.trim()) {
      setError('Task title is required.');
      return;
    }

    if (!startTime || !endTime) {
      setError('Start time and End time are required.');
      return;
    }

    const validation = validateSchedule(
      startTime,
      endTime,
      hasReminder && remindTime ? remindTime : null
    );

    if (!validation.valid) {
      setError(validation.error || 'Invalid schedule');
      return;
    }

    setIsSubmitting(true);
    try {
      const isoStart = parseLocalInputToIso(startTime);
      const isoEnd = parseLocalInputToIso(endTime);
      const isoRemind =
        hasReminder && remindTime ? parseLocalInputToIso(remindTime) : null;

      if (isEditing && initialTask && onSubmitUpdate) {
        await onSubmitUpdate(initialTask.id, {
          title: title.trim(),
          note: note.trim() || null,
          start_time: isoStart,
          end_time: isoEnd,
          remind: isoRemind,
        });
      } else if (onSubmitCreate) {
        await onSubmitCreate({
          title: title.trim(),
          note: note.trim() || null,
          start_time: isoStart,
          end_time: isoEnd,
          remind: isoRemind,
        });
      }

      onClose();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to save task';
      setError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="task-modal-title"
      className="relative w-full max-w-lg bg-canvas rounded-[20px] border border-hairline shadow-[0_24px_60px_rgba(25,19,13,0.18)] p-6 z-10 max-h-[92vh] flex flex-col"
    >
      <div className="flex items-center justify-between pb-3.5 border-b border-hairline">
        <div>
          <h2 id="task-modal-title" className="text-[17px] font-semibold text-ink">
            {isEditing ? 'Edit Task' : 'New Task'}
          </h2>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close task dialog"
          className="w-8 h-8 rounded-full flex items-center justify-center text-ink/60 hover:text-ink hover:bg-muted transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto pt-4 space-y-4 pr-0.5">
        {error && (
          <div
            role="alert"
            className="p-3 rounded-[14px] bg-panel border border-accent text-[13px] text-ink flex items-start gap-2"
          >
            <AlertCircle className="w-4 h-4 text-accent-text shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <div>
          <label
            htmlFor="task-title-input"
            className="block text-[12px] font-semibold text-accent-text mb-1.5"
          >
            Task Title
          </label>
          <input
            id="task-title-input"
            type="text"
            required
            maxLength={200}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Design review"
            className="w-full px-3.5 py-2.5 rounded-[14px] border border-hairline bg-panel text-[14px] text-ink placeholder:text-ink/40 focus:border-accent"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label
              htmlFor="task-start-input"
              className="text-[12px] font-semibold text-accent-text mb-1.5 flex items-center gap-1"
            >
              <Clock className="w-3.5 h-3.5" />
              <span>Start Time</span>
            </label>
            <input
              id="task-start-input"
              type="datetime-local"
              required
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              className="w-full px-3 py-2 rounded-[14px] border border-hairline bg-panel text-[13px] text-ink tabular-nums focus:border-accent"
            />
          </div>

          <div>
            <label
              htmlFor="task-end-input"
              className="text-[12px] font-semibold text-accent-text mb-1.5 flex items-center gap-1"
            >
              <Clock className="w-3.5 h-3.5" />
              <span>End Time</span>
            </label>
            <input
              id="task-end-input"
              type="datetime-local"
              required
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              className="w-full px-3 py-2 rounded-[14px] border border-hairline bg-panel text-[13px] text-ink tabular-nums focus:border-accent"
            />
          </div>
        </div>

        {/* Duration presets */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[12px] font-medium text-ink/60 mr-1">Duration:</span>
          {[
            { label: '+30m', mins: 30 },
            { label: '+45m', mins: 45 },
            { label: '+1h', mins: 60 },
            { label: '+2h', mins: 120 },
          ].map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => applyDurationMinutes(preset.mins)}
              className="px-2.5 py-1 rounded-full bg-muted hover:bg-accent/25 text-ink text-[12px] font-medium border border-hairline transition-colors cursor-pointer"
            >
              {preset.label}
            </button>
          ))}
        </div>

        {/* Reminder */}
        <div className="p-3.5 rounded-[14px] bg-panel border border-hairline space-y-2.5">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={hasReminder}
                onChange={(e) => setHasReminder(e.target.checked)}
                className="w-4 h-4 rounded accent-ink"
              />
              <span className="text-[13px] font-semibold text-ink flex items-center gap-1.5">
                <Bell className="w-3.5 h-3.5 text-accent-text" />
                Set Reminder
              </span>
            </label>

            {hasReminder && (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => applyReminderOffset(15)}
                  className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-canvas text-accent-text border border-hairline hover:bg-muted cursor-pointer"
                >
                  15m before
                </button>
                <button
                  type="button"
                  onClick={() => applyReminderOffset(30)}
                  className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-canvas text-accent-text border border-hairline hover:bg-muted cursor-pointer"
                >
                  30m before
                </button>
              </div>
            )}
          </div>

          {hasReminder && (
            <div>
              <input
                type="datetime-local"
                aria-label="Reminder time"
                value={remindTime}
                onChange={(e) => setRemindTime(e.target.value)}
                className="w-full px-3 py-2 rounded-[14px] border border-hairline bg-canvas text-[13px] text-ink tabular-nums focus:border-accent"
              />
              <p className="text-[11px] text-ink/60 mt-1">
                Remind time must be at or before start time.
              </p>
            </div>
          )}
        </div>

        <div>
          <label
            htmlFor="task-note-input"
            className="text-[12px] font-semibold text-accent-text mb-1.5 flex items-center gap-1"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Notes (Optional)</span>
          </label>
          <textarea
            id="task-note-input"
            rows={3}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Notes"
            className="w-full px-3.5 py-2.5 rounded-[14px] border border-hairline bg-panel text-[14px] text-ink placeholder:text-ink/40 focus:border-accent resize-none"
          />
        </div>

        <div className="pt-3 border-t border-hairline flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="h-9 px-4 rounded-full text-[13px] font-semibold text-ink/70 hover:text-ink hover:bg-muted transition-colors cursor-pointer"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={isSubmitting}
            className="h-9 px-5 rounded-full bg-ink text-canvas text-[13px] font-semibold hover:opacity-90 transition-opacity disabled:opacity-50 cursor-pointer"
          >
            {isSubmitting ? 'Saving...' : isEditing ? 'Save Changes' : 'Create Task'}
          </button>
        </div>
      </form>
    </div>
  );
}

export const TaskModal = ({
  isOpen,
  onClose,
  onSubmitCreate,
  onSubmitUpdate,
  initialTask,
  defaultDate,
}: TaskModalProps) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-ink/35"
        onClick={onClose}
      />

      <TaskModalForm
        key={
          initialTask
            ? `task-edit-${initialTask.id}`
            : `task-new-${defaultDate?.toISOString() || 'now'}`
        }
        onClose={onClose}
        onSubmitCreate={onSubmitCreate}
        onSubmitUpdate={onSubmitUpdate}
        initialTask={initialTask}
        defaultDate={defaultDate}
      />
    </div>
  );
};
