import { Bell, ChevronDown, Menu, Plus, Search, X } from 'lucide-react';

interface HeaderProps {
  selectedDate: Date;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onOpenCalendar: () => void;
  onOpenReminders: () => void;
  onNewTask: () => void;
  remindersCount: number;
  onOpenDrawer?: () => void;
}

export const Header = ({
  selectedDate,
  searchQuery,
  onSearchChange,
  onOpenCalendar,
  onOpenReminders,
  onNewTask,
  remindersCount,
  onOpenDrawer,
}: HeaderProps) => {
  const monthYearLabel = selectedDate.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  return (
    <header className="h-[76px] px-5 lg:px-7 border-b border-hairline flex items-center justify-between gap-3 bg-transparent shrink-0">
      <div className="flex items-center gap-2.5 min-w-0">
        {onOpenDrawer && (
          <button
            type="button"
            onClick={onOpenDrawer}
            aria-label="Open navigation sidebar"
            className="lg:hidden min-[1100px]:hidden w-9 h-9 rounded-full bg-panel border border-hairline flex items-center justify-center text-ink hover:bg-muted transition-colors shrink-0 cursor-pointer"
          >
            <Menu className="w-4 h-4" />
          </button>
        )}

        <button
          type="button"
          onClick={onOpenCalendar}
          aria-label={`Open agenda modal for ${monthYearLabel}`}
          className="inline-flex items-center gap-1.5 text-[17px] font-semibold text-ink hover:text-accent-text transition-colors cursor-pointer truncate"
        >
          <span className="truncate">{monthYearLabel}</span>
          <ChevronDown className="w-4 h-4 shrink-0 text-ink/70" />
        </button>
      </div>

      <div className="flex items-center gap-2.5 shrink-0">
        {/* Pill search */}
        <div className="relative w-[190px] sm:w-[240px]">
          <Search className="w-3.5 h-3.5 text-ink/50 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search tasks..."
            aria-label="Search tasks"
            className="w-full h-9 pl-9 pr-8 rounded-full bg-muted border border-hairline text-[14px] text-ink placeholder:text-ink/45 focus:border-accent"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full flex items-center justify-center text-ink/55 hover:text-ink cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Ink + New pill */}
        <button
          type="button"
          onClick={onNewTask}
          className="h-9 px-4 rounded-full bg-ink text-canvas text-[13px] font-semibold inline-flex items-center gap-1.5 hover:opacity-90 transition-opacity cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>New</span>
        </button>

        {/* Square icon button for reminders */}
        <button
          type="button"
          onClick={onOpenReminders}
          aria-label={`Open reminders (${remindersCount})`}
          className="w-9 h-9 rounded-[14px] bg-panel border border-hairline flex items-center justify-center text-ink hover:bg-muted transition-colors cursor-pointer"
        >
          <Bell className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
};
