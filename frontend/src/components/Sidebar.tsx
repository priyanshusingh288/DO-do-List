import { useEffect, useMemo, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  LogOut,
  Plus,
  X,
} from 'lucide-react';
import type { Task } from '../types/task';
import { isSameDay } from '../utils/dateUtils';
import { getTaskBarColorClass, sortTasksByStart } from '../utils/taskColors';

interface SidebarProps {
  tasks: Task[];
  selectedDate: Date;
  onSelectDate: (date: Date) => void;
  onToggleTask: (taskId: number) => void;
  onEditTask: (task: Task) => void;
  onAddTask: () => void;
  onLogout: () => void;
  userEmail: string | null;
  onCloseDrawer?: () => void;
}

const WEEKDAY_LABELS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

export const Sidebar = ({
  tasks,
  selectedDate,
  onSelectDate,
  onToggleTask,
  onEditTask,
  onAddTask,
  onLogout,
  userEmail,
  onCloseDrawer,
}: SidebarProps) => {
  const [viewMonth, setViewMonth] = useState(
    () => new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1)
  );
  const [isUpcomingOpen, setIsUpcomingOpen] = useState(true);
  const [isTasksOpen, setIsTasksOpen] = useState(true);
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 60_000);
    return () => window.clearInterval(id);
  }, []);

  const monthTitle = viewMonth.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  const calendarCells = useMemo(() => {
    const year = viewMonth.getFullYear();
    const month = viewMonth.getMonth();
    const firstWeekday = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const prevMonthLastDay = new Date(year, month, 0).getDate();

    const cells: { date: Date; isCurrentMonth: boolean }[] = [];

    for (let i = firstWeekday - 1; i >= 0; i--) {
      cells.push({
        date: new Date(year, month - 1, prevMonthLastDay - i),
        isCurrentMonth: false,
      });
    }

    for (let day = 1; day <= daysInMonth; day++) {
      cells.push({
        date: new Date(year, month, day),
        isCurrentMonth: true,
      });
    }

    const remainder = cells.length % 7;
    if (remainder !== 0) {
      const needed = 7 - remainder;
      for (let d = 1; d <= needed; d++) {
        cells.push({
          date: new Date(year, month + 1, d),
          isCurrentMonth: false,
        });
      }
    }

    return cells;
  }, [viewMonth]);

  const upcomingTasks = useMemo(() => {
    const incomplete = sortTasksByStart(tasks.filter((t) => !t.is_completed));
    const futureOrToday = incomplete.filter(
      (t) => new Date(t.end_time).getTime() >= nowMs
    );
    const list = futureOrToday.length > 0 ? futureOrToday : incomplete;
    return list.slice(0, 3);
  }, [tasks, nowMs]);

  const sortedTasks = useMemo(() => sortTasksByStart(tasks), [tasks]);

  const today = new Date();

  return (
    <aside className="w-[232px] h-full bg-transparent border-r border-hairline flex flex-col justify-between select-none">
      <div className="flex-1 overflow-y-auto px-4 pt-5 pb-4 space-y-5">
        {/* Wordmark */}
        <div className="flex items-center justify-between px-1">
          <span className="text-[24px] font-extrabold tracking-tight text-ink leading-none">
            DO-do List
          </span>
          {onCloseDrawer && (
            <button
              type="button"
              onClick={onCloseDrawer}
              aria-label="Close navigation menu"
              className="w-8 h-8 rounded-full flex items-center justify-center text-ink/70 hover:text-ink hover:bg-muted transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Mini month calendar */}
        <section aria-label="Mini calendar">
          <div className="flex items-center justify-between mb-2.5 px-1">
            <h2 className="text-[13px] font-semibold text-ink">{monthTitle}</h2>
            <div className="flex items-center gap-0.5">
              <button
                type="button"
                onClick={() =>
                  setViewMonth(
                    new Date(viewMonth.getFullYear(), viewMonth.getMonth() - 1, 1)
                  )
                }
                aria-label="Previous month"
                className="w-6 h-6 rounded-full flex items-center justify-center text-ink/70 hover:text-ink hover:bg-muted transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() =>
                  setViewMonth(
                    new Date(viewMonth.getFullYear(), viewMonth.getMonth() + 1, 1)
                  )
                }
                aria-label="Next month"
                className="w-6 h-6 rounded-full flex items-center justify-center text-ink/70 hover:text-ink hover:bg-muted transition-colors cursor-pointer"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-y-1 text-center">
            {WEEKDAY_LABELS.map((wd) => (
              <div
                key={wd}
                className="text-[11px] font-semibold text-accent-text py-1"
              >
                {wd}
              </div>
            ))}

            {calendarCells.map(({ date, isCurrentMonth }) => {
              const isSelected = isSameDay(date, selectedDate);
              const isToday = isSameDay(date, today);

              return (
                <button
                  key={date.toISOString()}
                  type="button"
                  onClick={() => {
                    onSelectDate(date);
                    if (!isCurrentMonth) {
                      setViewMonth(new Date(date.getFullYear(), date.getMonth(), 1));
                    }
                    onCloseDrawer?.();
                  }}
                  aria-label={date.toLocaleDateString('en-US', {
                    weekday: 'long',
                    month: 'long',
                    day: 'numeric',
                    year: 'numeric',
                  })}
                  aria-pressed={isSelected}
                  className={`h-7 w-7 mx-auto rounded-full text-[12px] tabular-nums flex items-center justify-center transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-accent text-canvas font-semibold'
                      : !isCurrentMonth
                      ? 'text-ink/30 hover:bg-muted'
                      : isToday
                      ? 'text-accent-text font-bold ring-1 ring-accent/60 hover:bg-muted'
                      : 'text-ink hover:bg-muted'
                  }`}
                >
                  {date.getDate()}
                </button>
              );
            })}
          </div>
        </section>

        <div className="border-t border-hairline" />

        {/* Upcoming: next 3 incomplete scheduled tasks */}
        <section aria-label="Upcoming tasks">
          <button
            type="button"
            onClick={() => setIsUpcomingOpen((v) => !v)}
            aria-expanded={isUpcomingOpen}
            className="w-full flex items-center justify-between px-1 py-1 text-[13px] font-semibold text-accent-text hover:text-ink transition-colors cursor-pointer"
          >
            <span>Upcoming</span>
            <ChevronDown
              className={`w-3.5 h-3.5 transition-transform ${
                isUpcomingOpen ? 'rotate-0' : '-rotate-90'
              }`}
            />
          </button>

          {isUpcomingOpen && (
            <div className="mt-2 space-y-1.5">
              {upcomingTasks.length === 0 ? (
                <p className="px-1 text-[12px] text-ink/50">
                  No upcoming tasks.
                </p>
              ) : (
                upcomingTasks.map((task) => {
                  const timeLabel = new Date(task.start_time).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                    hour12: false,
                  });
                  return (
                    <button
                      key={task.id}
                      type="button"
                      onClick={() => {
                        onEditTask(task);
                        onCloseDrawer?.();
                      }}
                      className="w-full text-left px-2 py-1.5 rounded-[14px] hover:bg-muted/70 transition-colors flex items-center gap-2 cursor-pointer"
                    >
                      <span
                        className={`w-2 h-2 rounded-full shrink-0 ${getTaskBarColorClass(
                          task.id
                        )}`}
                      />
                      <span className="text-[13px] font-medium text-ink truncate flex-1">
                        {task.title}
                      </span>
                      <span className="text-[11px] text-ink/60 tabular-nums shrink-0">
                        {timeLabel}
                      </span>
                    </button>
                  );
                })
              )}
            </div>
          )}
        </section>

        <div className="border-t border-hairline" />

        {/* Tasks: real toggle checkbox rows */}
        <section aria-label="All tasks">
          <button
            type="button"
            onClick={() => setIsTasksOpen((v) => !v)}
            aria-expanded={isTasksOpen}
            className="w-full flex items-center justify-between px-1 py-1 text-[13px] font-semibold text-accent-text hover:text-ink transition-colors cursor-pointer"
          >
            <span>Tasks</span>
            <ChevronDown
              className={`w-3.5 h-3.5 transition-transform ${
                isTasksOpen ? 'rotate-0' : '-rotate-90'
              }`}
            />
          </button>

          {isTasksOpen && (
            <div className="mt-2 space-y-1 max-h-[220px] overflow-y-auto pr-0.5">
              {sortedTasks.length === 0 ? (
                <p className="px-1 text-[12px] text-ink/50">No tasks yet.</p>
              ) : (
                sortedTasks.map((task) => (
                  <div
                    key={task.id}
                    className="flex items-center gap-2 px-1.5 py-1 rounded-[14px] hover:bg-muted/60 transition-colors"
                  >
                    <button
                      type="button"
                      onClick={() => onToggleTask(task.id)}
                      aria-label={
                        task.is_completed
                          ? `Mark ${task.title} incomplete`
                          : `Mark ${task.title} complete`
                      }
                      aria-pressed={task.is_completed}
                      className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                        task.is_completed
                          ? 'bg-ink border-ink text-canvas'
                          : 'border-ink/35 bg-canvas hover:border-ink'
                      }`}
                    >
                      {task.is_completed && <Check className="w-3 h-3 stroke-[2.5]" />}
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        onEditTask(task);
                        onCloseDrawer?.();
                      }}
                      className={`text-left text-[13px] truncate flex-1 cursor-pointer ${
                        task.is_completed
                          ? 'line-through text-ink/45'
                          : 'text-ink'
                      }`}
                    >
                      {task.title}
                    </button>
                  </div>
                ))
              )}
            </div>
          )}
        </section>
      </div>

      {/* Footer */}
      <div className="px-4 py-3 border-t border-hairline flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onLogout}
          title={userEmail ? `Sign out (${userEmail})` : 'Sign out'}
          aria-label={userEmail ? `Sign out (${userEmail})` : 'Sign out'}
          className="group inline-flex items-center gap-2 min-w-0 text-[12px] font-medium text-ink/75 hover:text-red-600 active:text-red-700 transition-colors cursor-pointer"
        >
          <span className="w-9 h-9 rounded-full border border-ink/25 bg-panel/70 flex items-center justify-center shrink-0 transition-colors group-hover:border-red-500 group-hover:bg-red-500/10 group-hover:text-red-600 group-active:border-red-600 group-active:bg-red-500/20">
            <LogOut className="w-3.5 h-3.5 shrink-0" />
          </span>
          <span className="truncate">{userEmail || 'Sign out'}</span>
        </button>

        <button
          type="button"
          onClick={onAddTask}
          aria-label="Add new task"
          className="w-9 h-9 rounded-full bg-ink text-canvas flex items-center justify-center shrink-0 hover:opacity-90 transition-opacity cursor-pointer"
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>
    </aside>
  );
};
