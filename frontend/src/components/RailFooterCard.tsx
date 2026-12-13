import type { Task } from '../types/task';
import { getTodayStatusSummary } from '../utils/taskColors';

interface RailFooterCardProps {
  tasks: Task[];
}

export const RailFooterCard = ({ tasks }: RailFooterCardProps) => {
  const { statusLine, todayCompleted, todayTotal } = getTodayStatusSummary(tasks);

  return (
    <section
      aria-label="Daily status"
      className="rounded-[14px] bg-panel border border-hairline overflow-hidden"
    >
      <div className="px-4 pt-3.5 pb-1">
        <p className="text-[13px] font-semibold text-ink">{statusLine}</p>
        {todayTotal > 0 && (
          <p className="text-[11px] text-ink/60 tabular-nums mt-0.5">
            {todayCompleted} of {todayTotal} scheduled today
          </p>
        )}
      </div>

      {/* Decorative hill shapes */}
      <svg
        viewBox="0 0 240 68"
        className="w-full h-[64px] block"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path
          d="M0 44 Q55 18 120 38 T240 30 L240 68 L0 68 Z"
          fill="var(--color-graph)"
          opacity="0.45"
        />
        <path
          d="M0 52 Q75 26 150 48 T240 42 L240 68 L0 68 Z"
          fill="var(--color-accent)"
          opacity="0.55"
        />
        <path
          d="M0 58 Q95 42 180 56 T240 52 L240 68 L0 68 Z"
          fill="var(--color-sidebar)"
        />
      </svg>
    </section>
  );
};
