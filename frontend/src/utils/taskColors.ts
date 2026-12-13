import type { Task } from '../types/task';

export const TASK_BAR_CLASSES = [
  'bg-bar-brown',
  'bg-bar-yellow',
  'bg-bar-green',
  'bg-bar-blue',
] as const;

export function getTaskBarColorClass(taskId: number): string {
  const index = Math.abs(taskId) % TASK_BAR_CLASSES.length;
  return TASK_BAR_CLASSES[index];
}

export function getLocalDateKey(dateInput: Date | string): string {
  const d = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function parseLocalDateKey(key: string): Date {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function getTimeOfDayGreeting(now: Date = new Date()): string {
  const hour = now.getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export function sortTasksByStart(tasks: Task[]): Task[] {
  return [...tasks].sort(
    (a, b) => new Date(a.start_time).getTime() - new Date(b.start_time).getTime()
  );
}

export function getTodayStatusSummary(tasks: Task[]) {
  const todayKey = getLocalDateKey(new Date());
  const todayTasks = tasks.filter((t) => getLocalDateKey(t.start_time) === todayKey);
  const todayTotal = todayTasks.length;
  const todayCompleted = todayTasks.filter((t) => t.is_completed).length;
  const todayRemaining = todayTotal - todayCompleted;

  let statusLine = 'Nothing planned today';
  if (todayTotal > 0) {
    statusLine = todayRemaining === 0 ? 'All done for today' : `${todayRemaining} to go`;
  }

  return {
    todayTotal,
    todayCompleted,
    todayRemaining,
    statusLine,
  };
}
