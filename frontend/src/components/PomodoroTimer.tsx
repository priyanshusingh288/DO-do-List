import { Pause, Play, RotateCcw } from 'lucide-react';

function formatClock(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

interface PomodoroTimerProps {
  remainingSeconds: number;
  totalSeconds: number;
  isRunning: boolean;
  onToggle: () => void;
  onReset: () => void;
  variant?: 'card' | 'circle';
}

export const PomodoroTimer = ({
  remainingSeconds,
  totalSeconds,
  isRunning,
  onToggle,
  onReset,
  variant = 'card',
}: PomodoroTimerProps) => {
  const clockText = formatClock(remainingSeconds);
  const progress = Math.max(0, Math.min(1, remainingSeconds / totalSeconds));

  if (variant === 'circle') {
    const size = 148;
    const strokeWidth = 8;
    const radius = (size - strokeWidth) / 2;
    const circumference = 2 * Math.PI * radius;
    const dashOffset = circumference * (1 - progress);

    return (
      <section
        aria-label="Focus timer"
        className="py-2 flex items-center justify-between gap-4"
      >
        <div
          className="relative flex items-center justify-center shrink-0"
          style={{ width: size, height: size }}
        >
          <svg width={size} height={size} className="-rotate-90" aria-hidden="true">
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke="var(--color-muted)"
              strokeWidth={strokeWidth}
            />
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke="var(--color-accent)"
              strokeWidth={strokeWidth}
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              className="transition-[stroke-dashoffset] duration-300"
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-[26px] font-extrabold tracking-tight text-ink tabular-nums">
              {clockText}
            </span>
          </div>
        </div>

        <div className="flex-1 flex flex-col gap-2">
          <button
            type="button"
            onClick={onToggle}
            aria-label={isRunning ? 'Pause timer' : 'Start timer'}
            className="min-h-[44px] px-4 rounded-full bg-ink text-canvas text-[13px] font-semibold inline-flex items-center justify-center gap-2 hover:opacity-90 transition-opacity cursor-pointer"
          >
            {isRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            <span>{isRunning ? 'Pause' : 'Start'}</span>
          </button>
          <button
            type="button"
            onClick={onReset}
            aria-label="Reset timer to 25:00"
            className="min-h-[44px] px-4 rounded-full bg-muted text-ink text-[13px] font-semibold border border-hairline inline-flex items-center justify-center gap-2 hover:bg-accent/20 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Reset</span>
          </button>
        </div>
      </section>
    );
  }

  return (
    <section aria-label="Focus timer" className="space-y-3">
      <h2 className="text-[17px] font-semibold text-ink leading-tight">Timer</h2>

      <div className="text-[32px] font-extrabold tracking-tight text-ink tabular-nums leading-none">
        {clockText}
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onToggle}
          aria-label={isRunning ? 'Pause timer' : 'Start timer'}
          className="flex-1 h-9 px-3 rounded-full bg-ink text-canvas text-[12px] font-semibold inline-flex items-center justify-center gap-1.5 hover:opacity-90 transition-opacity cursor-pointer"
        >
          {isRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
          <span>{isRunning ? 'Pause' : 'Start'}</span>
        </button>

        <button
          type="button"
          onClick={onReset}
          aria-label="Reset timer"
          className="w-9 h-9 rounded-full bg-muted border border-hairline text-ink flex items-center justify-center hover:bg-accent/20 transition-colors cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>
      </div>
    </section>
  );
};
