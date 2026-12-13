import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Bell,
  Calendar,
  CheckSquare,
  LogOut,
  MoreHorizontal,
  Plus,
  RefreshCw,
  Search,
  X,
} from 'lucide-react';
import type { TabType, Task } from '../types/task';
import { isSameDay } from '../utils/dateUtils';
import {
  getLocalDateKey,
  getTodayStatusSummary,
  sortTasksByStart,
} from '../utils/taskColors';
import { TaskRow } from './TaskRow';
import { ProgressGraph } from './ProgressGraph';
import { PomodoroTimer } from './PomodoroTimer';

interface MobileLayoutProps {
  tasks: Task[];
  selectedDate: Date;
  activeTab: TabType;
  searchQuery: string;
  isLoading: boolean;
  error: string | null;
  remindersCount: number;
  userEmail: string | null;
  timer: {
    remainingSeconds: number;
    totalSeconds: number;
    isRunning: boolean;
    toggle: () => void;
    reset: () => void;
  };
  onTabChange: (tab: TabType) => void;
  onSelectDate: (date: Date) => void;
  onSearchChange: (q: string) => void;
  onRetry: () => void;
  onToggleTask: (taskId: number) => void;
  onEditTask: (task: Task) => void;
  onDeleteTask: (taskId: number) => void;
  onAddTask: () => void;
  onAddTaskForDate: (date: Date) => void;
  onOpenCalendar: () => void;
  onOpenReminders: () => void;
  onLogout: () => void;
}

const AGENDA_DAYS_COUNT = 7;
const STRIP_DAYS_COUNT = 21;

export const MobileLayout = ({
  tasks,
  selectedDate,
  activeTab,
  searchQuery,
  isLoading,
  error,
  remindersCount,
  userEmail,
  timer,
  onTabChange,
  onSelectDate,
  onSearchChange,
  onRetry,
  onToggleTask,
  onEditTask,
  onDeleteTask,
  onAddTask,
  onAddTaskForDate,
  onOpenCalendar,
  onOpenReminders,
  onLogout,
}: MobileLayoutProps) => {
  const [isMoreOpen, setIsMoreOpen] = useState(false);
  const selectedChipRef = useRef<HTMLButtonElement | null>(null);

  const selectedKey = getLocalDateKey(selectedDate);
  const todayKey = getLocalDateKey(new Date());

  // Scroll selected date chip into view when changed externally (e.g. CalendarModal)
  useEffect(() => {
    selectedChipRef.current?.scrollIntoView({
      behavior: 'smooth',
      inline: 'center',
      block: 'nearest',
    });
  }, [selectedKey]);

  const filteredTasks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return tasks;
    return tasks.filter(
      (t) =>
        t.title.toLowerCase().includes(q) ||
        (t.note && t.note.toLowerCase().includes(q))
    );
  }, [tasks, searchQuery]);

  const tasksByDay = useMemo(() => {
    const map = new Map<string, Task[]>();
    for (const task of sortTasksByStart(filteredTasks)) {
      const key = getLocalDateKey(task.start_time);
      const list = map.get(key);
      if (list) {
        list.push(task);
      } else {
        map.set(key, [task]);
      }
    }
    return map;
  }, [filteredTasks]);

  const stripDays = useMemo(() => {
    const now = new Date();
    const todayBase = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const defaultStart = new Date(todayBase);
    defaultStart.setDate(todayBase.getDate() - 3);

    const defaultEnd = new Date(defaultStart);
    defaultEnd.setDate(defaultStart.getDate() + STRIP_DAYS_COUNT - 1);

    const selBase = new Date(
      selectedDate.getFullYear(),
      selectedDate.getMonth(),
      selectedDate.getDate()
    );

    const start =
      selBase >= defaultStart && selBase <= defaultEnd
        ? defaultStart
        : new Date(selBase.getFullYear(), selBase.getMonth(), selBase.getDate() - 3);

    const days: Date[] = [];
    for (let i = 0; i < STRIP_DAYS_COUNT; i++) {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      days.push(d);
    }
    return days;
  }, [selectedDate]);

  const agendaDays = useMemo(() => {
    const start = new Date(
      selectedDate.getFullYear(),
      selectedDate.getMonth(),
      selectedDate.getDate()
    );
    const days: Date[] = [];
    for (let i = 0; i < AGENDA_DAYS_COUNT; i++) {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      days.push(d);
    }
    return days;
  }, [selectedDate]);

  const summary = useMemo(() => getTodayStatusSummary(tasks), [tasks]);
  const todayPct =
    summary.todayTotal > 0
      ? Math.round((summary.todayCompleted / summary.todayTotal) * 100)
      : 0;

  return (
    <div className="min-h-screen bg-transparent text-ink flex flex-col">
      {/* Header: wordmark, agenda button, overflow */}
      <header className="px-4 pt-4 pb-3 border-b border-hairline flex items-center justify-between gap-2 bg-paper sticky top-0 z-20">
        <span className="text-[24px] font-extrabold tracking-tight text-ink leading-none">
          DO-do List
        </span>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onOpenCalendar}
            aria-label="Open calendar agenda"
            className="min-w-[44px] min-h-[44px] rounded-full bg-panel border border-hairline text-ink flex items-center justify-center hover:bg-muted transition-colors cursor-pointer"
          >
            <Calendar className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => setIsMoreOpen(true)}
            aria-label="Open menu and search"
            className="min-w-[44px] min-h-[44px] rounded-full bg-panel border border-hairline text-ink flex items-center justify-center hover:bg-muted transition-colors cursor-pointer"
          >
            <MoreHorizontal className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Horizontally swipeable date strip */}
      <div
        role="region"
        aria-label="Date strip"
        className="px-3 py-2.5 border-b border-hairline flex items-center gap-1.5 overflow-x-auto snap-x no-scrollbar bg-transparent"
      >
        {stripDays.map((day) => {
          const dayKey = getLocalDateKey(day);
          const isSelected = dayKey === selectedKey;
          const isToday = isSameDay(day, new Date());
          const hasTasks = tasks.some((t) => getLocalDateKey(t.start_time) === dayKey);
          const weekdayLabel = day.toLocaleDateString('en-US', { weekday: 'short' });

          return (
            <button
              key={dayKey}
              ref={isSelected ? selectedChipRef : undefined}
              type="button"
              onClick={() => onSelectDate(day)}
              aria-label={day.toLocaleDateString('en-US', {
                weekday: 'long',
                month: 'long',
                day: 'numeric',
              })}
              aria-pressed={isSelected}
              className={`min-w-[46px] min-h-[54px] px-2 py-1.5 rounded-[14px] snap-start shrink-0 flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer ${
                isSelected
                  ? 'bg-ink text-canvas'
                  : isToday
                  ? 'text-accent-text hover:bg-muted/70'
                  : 'text-ink hover:bg-muted/70'
              }`}
            >
              <span
                className={`text-[11px] font-medium leading-none ${
                  isSelected ? 'text-canvas/80' : 'text-accent-text'
                }`}
              >
                {weekdayLabel}
              </span>
              <span className="text-[15px] font-bold tabular-nums leading-none">
                {day.getDate()}
              </span>
              <span
                aria-hidden="true"
                className={`w-1.5 h-1.5 rounded-full ${
                  hasTasks
                    ? isSelected
                      ? 'bg-canvas'
                      : 'bg-accent'
                    : 'opacity-0'
                }`}
              />
            </button>
          );
        })}
      </div>

      {/* Scrollable body: 7-day grouped agenda, then progress graph and timer */}
      <main className="flex-1 px-4 pt-3 pb-28 space-y-5">
        {/* Agenda for selected day + next 6 days */}
        <section aria-label="Agenda" className="divide-y divide-hairline">
          {searchQuery.trim() && filteredTasks.length === 0 && (
            <div className="py-3">
              <p className="text-[13px] text-ink/70">
                No tasks match{' '}
                <span className="font-semibold text-ink">&ldquo;{searchQuery}&rdquo;</span>.
              </p>
            </div>
          )}

          {isLoading && tasks.length === 0 ? (
            <p className="py-6 text-[14px] text-ink/60">Loading schedule...</p>
          ) : error && tasks.length === 0 ? (
            <div className="py-4">
              <div className="p-4 rounded-[14px] bg-muted border border-hairline text-center space-y-2.5">
                <AlertCircle className="w-5 h-5 text-accent-text mx-auto" />
                <p className="text-[13px] text-ink/80">{error}</p>
                <button
                  type="button"
                  onClick={onRetry}
                  className="min-h-[44px] px-4 rounded-full bg-ink text-canvas text-[13px] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Retry</span>
                </button>
              </div>
            </div>
          ) : (
            agendaDays.map((dayDate) => {
              const dayKey = getLocalDateKey(dayDate);
              const dayTasks = tasksByDay.get(dayKey) || [];
              const isToday = dayKey === todayKey;
              const weekdayLong = dayDate.toLocaleDateString('en-US', {
                weekday: 'short',
                month: 'short',
                day: 'numeric',
              });

              return (
                <div key={dayKey} className="py-3.5 first:pt-1">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <div className="flex items-baseline gap-2 min-w-0">
                      <span className="text-[20px] font-extrabold tracking-tight text-ink tabular-nums leading-none">
                        {String(dayDate.getDate()).padStart(2, '0')}
                      </span>
                      <span className="text-[13px] font-semibold text-accent-text truncate">
                        {isToday ? `Today · ${weekdayLong}` : weekdayLong}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => onAddTaskForDate(dayDate)}
                      aria-label={`Add task for ${weekdayLong}`}
                      className="min-w-[44px] min-h-[44px] -mr-2 flex items-center justify-center text-ink/55 hover:text-ink cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>

                  {dayTasks.length === 0 ? (
                    <p className="text-[13px] text-ink/55 py-1">No tasks</p>
                  ) : (
                    <div className="divide-y divide-hairline">
                      {dayTasks.map((task) => (
                        <TaskRow
                          key={task.id}
                          task={task}
                          onEdit={onEditTask}
                          onToggle={onToggleTask}
                          onDelete={onDeleteTask}
                          variant="mobile"
                        />
                      ))}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </section>

        <div className="border-t border-hairline" />

        {/* Today x / y bar + 7-day progress graph */}
        <section aria-label="Today progress bar" className="space-y-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between text-[13px]">
              <span className="font-semibold text-ink tabular-nums">
                Today {summary.todayCompleted} / {summary.todayTotal}
              </span>
              <span className="text-[12px] text-accent-text font-medium">
                {summary.statusLine}
              </span>
            </div>
            <div className="w-full h-2 rounded-full bg-muted overflow-hidden">
              <div
                style={{ width: `${todayPct}%` }}
                className="h-full rounded-full bg-accent transition-all duration-300"
              />
            </div>
          </div>

          <ProgressGraph tasks={tasks} compact showTodayBar={false} />
        </section>

        <div className="border-t border-hairline" />

        {/* Circular timer */}
        <PomodoroTimer
          remainingSeconds={timer.remainingSeconds}
          totalSeconds={timer.totalSeconds}
          isRunning={timer.isRunning}
          onToggle={timer.toggle}
          onReset={timer.reset}
          variant="circle"
        />
      </main>

      {/* Bottom navigation: Today, Calendar, + (raised, ink), Reminders, More */}
      <nav
        aria-label="Mobile navigation"
        className="fixed bottom-0 inset-x-0 z-30 bg-sidebar border-t border-hairline pb-safe"
      >
        <div className="grid grid-cols-5 items-center h-[60px] px-1">
          <button
            type="button"
            onClick={() => {
              onTabChange('today');
              onSelectDate(new Date());
            }}
            aria-label="Today"
            className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold cursor-pointer ${
              activeTab === 'today' ? 'text-ink' : 'text-ink/55'
            }`}
          >
            <CheckSquare className="w-5 h-5" />
            <span>Today</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onTabChange('calendar');
              onOpenCalendar();
            }}
            aria-label="Calendar"
            className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold cursor-pointer ${
              activeTab === 'calendar' ? 'text-ink' : 'text-ink/55'
            }`}
          >
            <Calendar className="w-5 h-5" />
            <span>Calendar</span>
          </button>

          <div className="flex items-center justify-center">
            <button
              type="button"
              onClick={onAddTask}
              aria-label="Add new task"
              className="w-12 h-12 -mt-5 rounded-full bg-ink text-canvas flex items-center justify-center hover:opacity-90 transition-opacity cursor-pointer"
            >
              <Plus className="w-6 h-6" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              onTabChange('reminders');
              onOpenReminders();
            }}
            aria-label={`Reminders (${remindersCount})`}
            className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold cursor-pointer ${
              activeTab === 'reminders' ? 'text-ink' : 'text-ink/55'
            }`}
          >
            <Bell className="w-5 h-5" />
            <span>Reminders</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onTabChange('more');
              setIsMoreOpen(true);
            }}
            aria-label="More options"
            className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold cursor-pointer ${
              activeTab === 'more' ? 'text-ink' : 'text-ink/55'
            }`}
          >
            <MoreHorizontal className="w-5 h-5" />
            <span>More</span>
          </button>
        </div>
      </nav>

      {/* More sheet */}
      {isMoreOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center">
          <div
            className="fixed inset-0 bg-ink/35"
            onClick={() => {
              setIsMoreOpen(false);
              onTabChange('today');
            }}
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Search and account"
            className="relative w-full bg-canvas rounded-t-[20px] border-t border-hairline p-5 pb-safe space-y-4 z-10"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-[17px] font-semibold text-ink">More</h2>
              <button
                type="button"
                onClick={() => {
                  setIsMoreOpen(false);
                  onTabChange('today');
                }}
                aria-label="Close menu"
                className="min-w-[44px] min-h-[44px] rounded-full flex items-center justify-center text-ink/70 hover:bg-muted cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="relative">
              <Search className="w-4 h-4 text-ink/50 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search tasks..."
                aria-label="Search tasks"
                className="w-full min-h-[44px] pl-10 pr-4 rounded-full bg-muted border border-hairline text-[14px] text-ink placeholder:text-ink/45"
              />
            </div>

            <div className="pt-2 border-t border-hairline flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => {
                  onRetry();
                  setIsMoreOpen(false);
                  onTabChange('today');
                }}
                className="min-h-[44px] px-4 rounded-full bg-panel border border-hairline text-[13px] font-semibold text-ink inline-flex items-center gap-2 cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" />
                <span>Refresh</span>
              </button>

              <button
                type="button"
                onClick={onLogout}
                className="group min-h-[44px] pr-3.5 pl-1.5 rounded-full bg-muted border border-hairline text-[13px] font-semibold text-ink hover:border-red-500 hover:text-red-600 hover:bg-red-500/10 active:border-red-600 active:bg-red-500/20 inline-flex items-center gap-2 transition-colors cursor-pointer"
              >
                <span className="w-8 h-8 rounded-full border border-ink/25 bg-canvas flex items-center justify-center shrink-0 transition-colors group-hover:border-red-500 group-hover:bg-red-500/10 group-hover:text-red-600 group-active:border-red-600 group-active:bg-red-500/20">
                  <LogOut className="w-4 h-4" />
                </span>
                <span className="truncate">{userEmail || 'Sign out'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
