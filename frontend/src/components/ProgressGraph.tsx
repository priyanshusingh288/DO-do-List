import { useMemo } from 'react';
import type { Task } from '../types/task';
import { getLocalDateKey, getTodayStatusSummary } from '../utils/taskColors';

interface ProgressGraphProps {
  tasks: Task[];
  compact?: boolean;
  showTodayBar?: boolean;
}

export const ProgressGraph = ({
  tasks,
  compact = false,
  showTodayBar = true,
}: ProgressGraphProps) => {
  const { days, summary } = useMemo(() => {
    const countsByDay = new Map<string, { scheduled: number; completed: number }>();

    for (const task of tasks) {
      const key = getLocalDateKey(task.start_time);
      const entry = countsByDay.get(key) || { scheduled: 0, completed: 0 };
      entry.scheduled += 1;
      if (task.is_completed) entry.completed += 1;
      countsByDay.set(key, entry);
    }

    const now = new Date();
    const todayBase = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const resultDays: {
      key: string;
      initial: string;
      weekdayShort: string;
      scheduled: number;
      completed: number;
      ratio: number;
      isToday: boolean;
    }[] = [];

    for (let offset = 6; offset >= 0; offset--) {
      const d = new Date(todayBase);
      d.setDate(todayBase.getDate() - offset);
      const key = getLocalDateKey(d);
      const counts = countsByDay.get(key) || { scheduled: 0, completed: 0 };
      const ratio = counts.scheduled > 0 ? counts.completed / counts.scheduled : 0;

      resultDays.push({
        key,
        initial: d.toLocaleDateString('en-US', { weekday: 'narrow' }),
        weekdayShort: d.toLocaleDateString('en-US', { weekday: 'short' }),
        scheduled: counts.scheduled,
        completed: counts.completed,
        ratio,
        isToday: offset === 0,
      });
    }

    return {
      days: resultDays,
      summary: getTodayStatusSummary(tasks),
    };
  }, [tasks]);

  const todayPct =
    summary.todayTotal > 0
      ? Math.round((summary.todayCompleted / summary.todayTotal) * 100)
      : 0;

  return (
    <section aria-label="Progress" className="space-y-3">
      <div>
        <h2 className="text-[17px] font-semibold text-ink leading-tight">
          Progress
        </h2>
        <p className="text-[12px] text-accent-text mt-0.5 tabular-nums">
          {summary.todayRemaining}{' '}
          {summary.todayRemaining === 1 ? 'task' : 'tasks'} left today
        </p>
      </div>

      {/* 7-day bar chart */}
      <div className="space-y-1.5">
        <div
          className={`grid grid-cols-7 gap-2 items-end px-1 ${
            compact ? 'h-[68px]' : 'h-[84px]'
          }`}
        >
          {days.map((day) => {
            const label = `${day.weekdayShort}: ${day.completed} of ${day.scheduled} done`;
            const heightStyle =
              day.scheduled === 0 || day.completed === 0
                ? '4px'
                : `${Math.max(12, Math.round(day.ratio * 100))}%`;

            return (
              <div
                key={day.key}
                title={label}
                aria-label={label}
                tabIndex={0}
                className="h-full flex flex-col justify-end items-center"
              >
                <div className="w-full h-full flex items-end justify-center">
                  <div
                    style={{ height: heightStyle }}
                    className={`w-full max-w-[18px] rounded-t-[4px] transition-all duration-300 ${
                      day.isToday ? 'bg-accent' : 'bg-graph'
                    } ${day.scheduled === 0 ? 'opacity-55' : 'opacity-100'}`}
                  />
                </div>
              </div>
            );
          })}
        </div>

        <div className="grid grid-cols-7 gap-2 text-center px-1">
          {days.map((day) => (
            <span
              key={`${day.key}-label`}
              className={`text-[11px] font-semibold ${
                day.isToday ? 'text-accent-text' : 'text-ink/55'
              }`}
            >
              {day.initial}
            </span>
          ))}
        </div>
      </div>

      {/* Today progress bar */}
      {showTodayBar && (
        <div className="space-y-1.5 pt-2 border-t border-hairline">
          <div className="flex items-center justify-between text-[12px]">
            <span className="font-medium text-ink tabular-nums">
              Today {summary.todayCompleted} / {summary.todayTotal}
            </span>
            <span className="text-ink/60 tabular-nums">{todayPct}%</span>
          </div>
          <div className="w-full h-1.5 rounded-full bg-muted overflow-hidden">
            <div
              style={{ width: `${todayPct}%` }}
              className="h-full rounded-full bg-accent transition-all duration-300"
            />
          </div>
          <p className="text-[11px] text-ink/55">Tasks done by scheduled day</p>
        </div>
      )}
      {!showTodayBar && (
        <p className="text-[11px] text-ink/55">Tasks done by scheduled day</p>
      )}
    </section>
  );
};
