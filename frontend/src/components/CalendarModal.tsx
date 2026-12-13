import { useState } from 'react';
import {
  Calendar as CalendarIcon,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Plus,
  X,
} from 'lucide-react';
import type { Task } from '../types/task';
import { formatTimeRange, isSameDay } from '../utils/dateUtils';
import { getTaskBarColorClass, sortTasksByStart } from '../utils/taskColors';

interface CalendarModalProps {
  isOpen: boolean;
  onClose: () => void;
  tasks: Task[];
  selectedDate: Date;
  onSelectDate: (date: Date) => void;
  onAddTaskForDate: (date: Date) => void;
  onToggleTask: (taskId: number) => void;
}

export const CalendarModal = ({
  isOpen,
  onClose,
  tasks,
  selectedDate,
  onSelectDate,
  onAddTaskForDate,
  onToggleTask,
}: CalendarModalProps) => {
  const [currentMonth, setCurrentMonth] = useState<Date>(
    () => new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1)
  );

  if (!isOpen) return null;

  const prevMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1));
  };

  const nextMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1));
  };

  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();
  const firstDayIndex = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const calendarDays: (Date | null)[] = [];
  for (let i = 0; i < firstDayIndex; i++) calendarDays.push(null);
  for (let d = 1; d <= daysInMonth; d++) calendarDays.push(new Date(year, month, d));

  const dayTasks = sortTasksByStart(
    tasks.filter((t) => isSameDay(new Date(t.start_time), selectedDate))
  );

  const monthLabel = currentMonth.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  const formattedSelected = selectedDate.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 select-none">
      <div
        className="fixed inset-0 bg-ink/35"
        onClick={onClose}
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="calendar-modal-title"
        className="relative w-full max-w-lg bg-canvas rounded-[20px] border border-hairline shadow-[0_24px_60px_rgba(25,19,13,0.18)] p-6 z-10 max-h-[92vh] flex flex-col"
      >
        <div className="flex items-center justify-between pb-3 border-b border-hairline">
          <div className="flex items-center gap-2.5">
            <CalendarIcon className="w-4 h-4 text-accent-text" />
            <h2 id="calendar-modal-title" className="text-[17px] font-semibold text-ink">
              Calendar Agenda
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close calendar modal"
            className="w-8 h-8 rounded-full flex items-center justify-center text-ink/60 hover:text-ink hover:bg-muted transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto pt-4 space-y-4">
          <div className="flex items-center justify-between px-1">
            <h3 className="font-semibold text-[14px] text-ink">{monthLabel}</h3>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={prevMonth}
                aria-label="Previous month"
                className="w-7 h-7 rounded-full flex items-center justify-center text-ink/70 hover:bg-muted transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  const now = new Date();
                  setCurrentMonth(new Date(now.getFullYear(), now.getMonth(), 1));
                  onSelectDate(now);
                }}
                className="px-2.5 py-1 rounded-full text-[11px] font-semibold text-ink bg-muted hover:bg-accent/25 transition-colors cursor-pointer"
              >
                Today
              </button>
              <button
                type="button"
                onClick={nextMonth}
                aria-label="Next month"
                className="w-7 h-7 rounded-full flex items-center justify-center text-ink/70 hover:bg-muted transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-semibold text-accent-text">
            {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((d) => (
              <div key={d} className="py-1">
                {d}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1">
            {calendarDays.map((date, idx) => {
              if (!date) return <div key={`empty-${idx}`} className="h-9" />;

              const isSelected = isSameDay(date, selectedDate);
              const isToday = isSameDay(date, new Date());
              const countForDay = tasks.filter((t) =>
                isSameDay(new Date(t.start_time), date)
              ).length;

              return (
                <button
                  key={date.toISOString()}
                  type="button"
                  onClick={() => onSelectDate(date)}
                  aria-label={date.toLocaleDateString('en-US', {
                    month: 'long',
                    day: 'numeric',
                    year: 'numeric',
                  })}
                  className={`h-9 rounded-full flex flex-col items-center justify-center text-[12px] tabular-nums transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-accent text-canvas font-semibold'
                      : isToday
                      ? 'ring-1 ring-accent text-accent-text font-semibold hover:bg-muted'
                      : 'text-ink hover:bg-muted'
                  }`}
                >
                  <span>{date.getDate()}</span>
                  {countForDay > 0 && (
                    <span
                      className={`w-1 h-1 rounded-full mt-0.5 ${
                        isSelected ? 'bg-canvas' : 'bg-accent'
                      }`}
                    />
                  )}
                </button>
              );
            })}
          </div>

          <div className="pt-3 border-t border-hairline">
            <div className="flex items-center justify-between mb-2.5">
              <span className="text-[13px] font-semibold text-ink">
                Tasks for {formattedSelected} ({dayTasks.length})
              </span>
              <button
                type="button"
                onClick={() => onAddTaskForDate(selectedDate)}
                className="text-[12px] font-semibold text-accent-text hover:underline inline-flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add for this day</span>
              </button>
            </div>

            {dayTasks.length > 0 ? (
              <div className="space-y-2">
                {dayTasks.map((t) => (
                  <div
                    key={t.id}
                    className="p-3 rounded-[14px] bg-panel border border-hairline flex items-center gap-3"
                  >
                    <button
                      type="button"
                      onClick={() => onToggleTask(t.id)}
                      aria-label={
                        t.is_completed
                          ? `Mark ${t.title} incomplete`
                          : `Mark ${t.title} complete`
                      }
                      className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 cursor-pointer ${
                        t.is_completed
                          ? 'bg-ink border-ink text-canvas'
                          : 'border-ink/30 bg-canvas'
                      }`}
                    >
                      {t.is_completed && <Check className="w-3 h-3 stroke-[2.5]" />}
                    </button>

                    <span
                      aria-hidden="true"
                      className={`w-1 h-7 rounded-full shrink-0 ${getTaskBarColorClass(
                        t.id
                      )}`}
                    />

                    <div className="min-w-0 flex-1">
                      <div
                        className={`text-[13px] font-semibold truncate ${
                          t.is_completed ? 'line-through text-ink/45' : 'text-ink'
                        }`}
                      >
                        {t.title}
                      </div>
                      <div className="text-[11px] text-ink/60 tabular-nums mt-0.5 flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        <span>{formatTimeRange(t.start_time, t.end_time)}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-5 text-[13px] text-ink/60 bg-muted rounded-[14px] border border-hairline">
                No tasks scheduled yet.
              </div>
            )}
          </div>
        </div>

        <div className="pt-3 mt-3 border-t border-hairline flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="h-9 px-5 rounded-full bg-ink text-canvas text-[13px] font-semibold hover:opacity-90 cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
