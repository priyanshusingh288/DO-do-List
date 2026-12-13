import { useEffect, useMemo, useRef } from 'react';
import { AlertCircle, FileText, Plus, RefreshCw } from 'lucide-react';
import type { Task } from '../types/task';
import { getLocalDateKey, sortTasksByStart } from '../utils/taskColors';
import { TaskRow } from './TaskRow';

interface AgendaViewProps {
  tasks: Task[];
  selectedDate: Date;
  searchQuery: string;
  isLoading: boolean;
  error: string | null;
  onRetry: () => void;
  onSelectDate: (date: Date) => void;
  onAddTaskForDate: (date: Date) => void;
  onEditTask: (task: Task) => void;
  onToggleTask: (taskId: number) => void;
  onDeleteTask: (taskId: number) => void;
}

const AGENDA_DAYS_COUNT = 7;

export const AgendaView = ({
  tasks,
  selectedDate,
  searchQuery,
  isLoading,
  error,
  onRetry,
  onSelectDate,
  onAddTaskForDate,
  onEditTask,
  onToggleTask,
  onDeleteTask,
}: AgendaViewProps) => {
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const selectedKey = getLocalDateKey(selectedDate);

  // Scroll back to top whenever selectedDate changes (first block starts at selectedDate)
  useEffect(() => {
    scrollContainerRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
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

  if (isLoading && tasks.length === 0) {
    return (
      <div className="flex-1 p-6 bg-transparent flex items-center justify-center">
        <p className="text-[14px] text-ink/60">Loading schedule...</p>
      </div>
    );
  }

  if (error && tasks.length === 0) {
    return (
      <div className="flex-1 p-8 flex items-center justify-center bg-transparent">
        <div className="max-w-sm w-full p-6 rounded-[14px] bg-muted border border-hairline text-center space-y-3">
          <AlertCircle className="w-6 h-6 text-accent-text mx-auto" />
          <div className="space-y-1">
            <h2 className="text-[17px] font-semibold text-ink">
              Could not load your schedule
            </h2>
            <p className="text-[13px] text-ink/70">{error}</p>
          </div>
          <button
            type="button"
            onClick={onRetry}
            className="h-9 px-4 rounded-full bg-ink text-canvas text-[13px] font-semibold inline-flex items-center gap-1.5 hover:opacity-90 transition cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Try again</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={scrollContainerRef}
      className="flex-1 overflow-y-auto bg-transparent px-5 lg:px-7 py-2 divide-y divide-hairline"
    >
      {searchQuery.trim() && filteredTasks.length === 0 && (
        <div className="py-6">
          <div className="p-4 rounded-[14px] bg-muted border border-hairline flex items-center justify-between gap-3">
            <p className="text-[14px] text-ink/75">
              No tasks match <span className="font-semibold text-ink">&ldquo;{searchQuery}&rdquo;</span>.
            </p>
          </div>
        </div>
      )}

      {agendaDays.map((dayDate) => {
        const dayKey = getLocalDateKey(dayDate);
        const dayTasks = tasksByDay.get(dayKey) || [];
        const isSelected = dayKey === selectedKey;
        const twoDigitDay = String(dayDate.getDate()).padStart(2, '0');
        const weekdayShort = dayDate.toLocaleDateString('en-US', {
          weekday: 'short',
        });

        return (
          <section
            key={dayKey}
            aria-label={dayDate.toLocaleDateString('en-US', {
              weekday: 'long',
              month: 'long',
              day: 'numeric',
            })}
            className="py-6 first:pt-5 flex flex-col min-[900px]:flex-row gap-5 min-[900px]:gap-7 items-stretch"
          >
            {/* Left: huge two-digit date + weekday beside it */}
            <div className="min-[900px]:w-[205px] xl:w-[235px] shrink-0 flex items-start gap-2.5 select-none">
              <button
                type="button"
                onClick={() => onSelectDate(dayDate)}
                aria-label={`Select ${dayDate.toLocaleDateString('en-US', {
                  month: 'long',
                  day: 'numeric',
                })}`}
                className="text-left group inline-flex items-start gap-2 cursor-pointer"
              >
                <span
                  className={`text-[84px] min-[1100px]:text-[124px] xl:text-[150px] font-extrabold leading-[0.84] tracking-[-0.06em] tabular-nums transition-colors ${
                    isSelected ? 'text-ink' : 'text-ink/85 group-hover:text-ink'
                  }`}
                >
                  {twoDigitDay}
                </span>

                <span className="pt-2 flex flex-col items-center gap-1.5">
                  <span className="text-[13px] font-semibold text-accent-text">
                    {weekdayShort}
                  </span>
                  {!isSelected && (
                    <span
                      aria-hidden="true"
                      className="w-1.5 h-1.5 rounded-full bg-accent"
                    />
                  )}
                </span>
              </button>
            </div>

            {/* Right: task rows or empty state */}
            <div className="flex-1 min-w-0 flex flex-col justify-center">
              {dayTasks.length === 0 ? (
                <div className="rounded-[14px] bg-muted border border-hairline px-4 py-4 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <FileText className="w-4 h-4 text-ink/55 shrink-0" />
                    <p className="text-[14px] text-ink/70 truncate">
                      No tasks scheduled yet.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onAddTaskForDate(dayDate)}
                    aria-label={`Add task for ${dayDate.toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                    })}`}
                    className="w-8 h-8 rounded-full bg-ink text-canvas flex items-center justify-center shrink-0 hover:opacity-90 transition-opacity cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <div className="divide-y divide-hairline">
                  {dayTasks.map((task) => (
                    <TaskRow
                      key={task.id}
                      task={task}
                      onEdit={onEditTask}
                      onToggle={onToggleTask}
                      onDelete={onDeleteTask}
                      variant="desktop"
                    />
                  ))}
                </div>
              )}
            </div>
          </section>
        );
      })}
    </div>
  );
};
