import { useCallback, useEffect, useState } from 'react';
import type {
  TabType,
  Task,
  TaskCreateInput,
  TaskUpdateInput,
} from './types/task';
import {
  setUnauthorizedHandler,
  taskApi,
  tokenStorage,
} from './services/api';
import { AuthScreen } from './components/AuthScreen';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { AgendaView } from './components/AgendaView';
import { ProgressGraph } from './components/ProgressGraph';
import { PomodoroTimer } from './components/PomodoroTimer';
import { usePomodoroTimer } from './hooks/usePomodoroTimer';
import { RailFooterCard } from './components/RailFooterCard';
import { MobileLayout } from './components/MobileLayout';
import { TaskModal } from './components/TaskModal';
import { CalendarModal } from './components/CalendarModal';
import { RemindersModal } from './components/RemindersModal';
import { Toast } from './components/Toast';
import type { ToastMessage } from './components/Toast';

export function App() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() =>
    Boolean(tokenStorage.getToken())
  );
  const [userEmail, setUserEmail] = useState<string | null>(() =>
    tokenStorage.getEmail()
  );

  const [tasks, setTasks] = useState<Task[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(() =>
    Boolean(tokenStorage.getToken())
  );
  const [loadError, setLoadError] = useState<string | null>(null);

  const [selectedDate, setSelectedDate] = useState<Date>(() => new Date());
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeTab, setActiveTab] = useState<TabType>('today');

  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isCalendarModalOpen, setIsCalendarModalOpen] = useState(false);
  const [isRemindersModalOpen, setIsRemindersModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [modalDefaultDate, setModalDefaultDate] = useState<Date | undefined>(
    undefined
  );

  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const timer = usePomodoroTimer(25 * 60);

  const addToast = useCallback(
    (type: 'success' | 'error' | 'info', text: string) => {
      const id = Math.random().toString(36).substring(2, 9);
      setToasts((prev) => [...prev, { id, type, text }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3500);
    },
    []
  );

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const handleLogout = useCallback(
    (expired = false) => {
      tokenStorage.clear();
      setIsAuthenticated(false);
      setUserEmail(null);
      setTasks([]);
      setLoadError(null);
      setSearchQuery('');
      setIsDrawerOpen(false);
      setIsAddModalOpen(false);
      setIsEditModalOpen(false);
      setIsCalendarModalOpen(false);
      setIsRemindersModalOpen(false);
      if (expired) {
        addToast('error', 'Session expired. Please sign in again.');
      }
    },
    [addToast]
  );

  useEffect(() => {
    setUnauthorizedHandler(() => handleLogout(true));
    return () => setUnauthorizedHandler(null);
  }, [handleLogout]);

  const loadTasks = useCallback(async () => {
    if (!tokenStorage.getToken()) return;
    setIsLoading(true);
    setLoadError(null);
    try {
      const data = await taskApi.getTasks();
      setTasks(data);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Could not load tasks';
      setLoadError(message);
      addToast('error', message);
    } finally {
      setIsLoading(false);
    }
  }, [addToast]);

  useEffect(() => {
    if (!isAuthenticated) return;
    let cancelled = false;
    taskApi
      .getTasks()
      .then((data) => {
        if (!cancelled) {
          setTasks(data);
          setLoadError(null);
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          const message = err instanceof Error ? err.message : 'Could not load tasks';
          setLoadError(message);
          addToast('error', message);
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [isAuthenticated, addToast]);

  const handleToggleTask = async (taskId: number) => {
    setTasks((prev) =>
      prev.map((t) =>
        t.id === taskId ? { ...t, is_completed: !t.is_completed } : t
      )
    );
    try {
      const updated = await taskApi.toggleTask(taskId);
      setTasks((prev) => prev.map((t) => (t.id === taskId ? updated : t)));
      addToast(
        'success',
        updated.is_completed ? 'Task completed' : 'Task marked active'
      );
    } catch (err: unknown) {
      setTasks((prev) =>
        prev.map((t) =>
          t.id === taskId ? { ...t, is_completed: !t.is_completed } : t
        )
      );
      const message =
        err instanceof Error ? err.message : 'Failed to update task';
      addToast('error', message);
    }
  };

  const handleDeleteTask = async (taskId: number) => {
    const previous = [...tasks];
    setTasks((prev) => prev.filter((t) => t.id !== taskId));
    try {
      await taskApi.deleteTask(taskId);
      addToast('info', 'Task deleted');
    } catch (err: unknown) {
      setTasks(previous);
      const message =
        err instanceof Error ? err.message : 'Failed to delete task';
      addToast('error', message);
    }
  };

  const handleCreateTask = async (input: TaskCreateInput) => {
    const created = await taskApi.createTask(input);
    setTasks((prev) => [...prev, created]);
    addToast('success', 'Task added');
  };

  const handleUpdateTask = async (taskId: number, updates: TaskUpdateInput) => {
    const updated = await taskApi.updateTask(taskId, updates);
    setTasks((prev) => prev.map((t) => (t.id === taskId ? updated : t)));
    addToast('success', 'Task updated');
  };

  const handleOpenAddModal = (date?: Date) => {
    setModalDefaultDate(date ?? selectedDate);
    setIsAddModalOpen(true);
  };

  const handleOpenEditModal = (task: Task) => {
    setEditingTask(task);
    setIsEditModalOpen(true);
  };

  const remindersCount = tasks.filter((t) => !!t.remind && !t.is_completed).length;

  if (!isAuthenticated) {
    return (
      <>
        <Toast toasts={toasts} onDismiss={removeToast} />
        <AuthScreen
          onAuthenticated={(email) => {
            setUserEmail(email);
            setIsLoading(true);
            setIsAuthenticated(true);
          }}
        />
      </>
    );
  }

  return (
    <>
      <Toast toasts={toasts} onDismiss={removeToast} />

      {/* Mobile (< 768px) */}
      <div className="md:hidden">
        <MobileLayout
          tasks={tasks}
          selectedDate={selectedDate}
          activeTab={activeTab}
          searchQuery={searchQuery}
          isLoading={isLoading}
          error={loadError}
          remindersCount={remindersCount}
          userEmail={userEmail}
          timer={timer}
          onTabChange={setActiveTab}
          onSelectDate={setSelectedDate}
          onSearchChange={setSearchQuery}
          onRetry={loadTasks}
          onToggleTask={handleToggleTask}
          onEditTask={handleOpenEditModal}
          onDeleteTask={handleDeleteTask}
          onAddTask={() => handleOpenAddModal(selectedDate)}
          onAddTaskForDate={(d) => handleOpenAddModal(d)}
          onOpenCalendar={() => setIsCalendarModalOpen(true)}
          onOpenReminders={() => setIsRemindersModalOpen(true)}
          onLogout={() => handleLogout(false)}
        />
      </div>

      {/* Tablet (768–1099px) & Desktop (>= 1100px) */}
      <div className="hidden md:flex min-h-screen bg-transparent p-4 lg:p-6 items-stretch justify-center">
        <div className="w-full max-w-[1400px] min-h-[calc(100vh-3rem)] bg-transparent rounded-[20px] border border-hairline shadow-[0_24px_60px_rgba(25,19,13,0.12)] overflow-hidden grid grid-cols-1 min-[1100px]:grid-cols-[232px_1fr_240px]">
          {/* Desktop persistent sidebar (>= 1100px) */}
          <div className="hidden min-[1100px]:block min-h-0">
            <Sidebar
              tasks={tasks}
              selectedDate={selectedDate}
              onSelectDate={setSelectedDate}
              onToggleTask={handleToggleTask}
              onEditTask={handleOpenEditModal}
              onAddTask={() => handleOpenAddModal(selectedDate)}
              onLogout={() => handleLogout(false)}
              userEmail={userEmail}
            />
          </div>

          {/* Center column: Header + Agenda (+ Right rail dropped below on 768–1099px) */}
          <div className="flex flex-col min-w-0 min-h-0">
            <Header
              selectedDate={selectedDate}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              onOpenCalendar={() => setIsCalendarModalOpen(true)}
              onOpenReminders={() => setIsRemindersModalOpen(true)}
              onNewTask={() => handleOpenAddModal(selectedDate)}
              remindersCount={remindersCount}
              onOpenDrawer={() => setIsDrawerOpen(true)}
            />

            <AgendaView
              tasks={tasks}
              selectedDate={selectedDate}
              searchQuery={searchQuery}
              isLoading={isLoading}
              error={loadError}
              onRetry={loadTasks}
              onSelectDate={setSelectedDate}
              onAddTaskForDate={(d) => handleOpenAddModal(d)}
              onEditTask={handleOpenEditModal}
              onToggleTask={handleToggleTask}
              onDeleteTask={handleDeleteTask}
            />

            {/* Tablet right rail dropped below agenda (768–1099px) */}
            <div className="min-[1100px]:hidden border-t border-hairline bg-transparent p-5 grid grid-cols-3 gap-4">
              <ProgressGraph tasks={tasks} />
              <PomodoroTimer
                remainingSeconds={timer.remainingSeconds}
                totalSeconds={timer.totalSeconds}
                isRunning={timer.isRunning}
                onToggle={timer.toggle}
                onReset={timer.reset}
              />
              <RailFooterCard tasks={tasks} />
            </div>
          </div>

          {/* Desktop right rail (>= 1100px) */}
          <aside className="hidden min-[1100px]:flex flex-col justify-between gap-4 w-[240px] bg-transparent border-l border-hairline p-4 overflow-y-auto">
            <div className="space-y-4">
              <ProgressGraph tasks={tasks} />
              <div className="border-t border-hairline pt-4">
                <PomodoroTimer
                  remainingSeconds={timer.remainingSeconds}
                  totalSeconds={timer.totalSeconds}
                  isRunning={timer.isRunning}
                  onToggle={timer.toggle}
                  onReset={timer.reset}
                />
              </div>
            </div>
            <RailFooterCard tasks={tasks} />
          </aside>
        </div>
      </div>

      {/* Tablet sidebar drawer (768–1099px) */}
      {isDrawerOpen && (
        <div className="fixed inset-0 z-50 hidden md:flex min-[1100px]:hidden">
          <div
            className="fixed inset-0 bg-ink/35"
            onClick={() => setIsDrawerOpen(false)}
          />
          <div className="relative z-10 h-full bg-paper border-r border-hairline">
            <Sidebar
              tasks={tasks}
              selectedDate={selectedDate}
              onSelectDate={setSelectedDate}
              onToggleTask={handleToggleTask}
              onEditTask={handleOpenEditModal}
              onAddTask={() => {
                setIsDrawerOpen(false);
                handleOpenAddModal(selectedDate);
              }}
              onLogout={() => handleLogout(false)}
              userEmail={userEmail}
              onCloseDrawer={() => setIsDrawerOpen(false)}
            />
          </div>
        </div>
      )}

      {/* Shared Modals */}
      <TaskModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSubmitCreate={handleCreateTask}
        defaultDate={modalDefaultDate ?? selectedDate}
      />

      <TaskModal
        isOpen={isEditModalOpen}
        onClose={() => {
          setIsEditModalOpen(false);
          setEditingTask(null);
        }}
        onSubmitUpdate={handleUpdateTask}
        initialTask={editingTask}
      />

      <CalendarModal
        isOpen={isCalendarModalOpen}
        onClose={() => {
          setIsCalendarModalOpen(false);
          setActiveTab('today');
        }}
        tasks={tasks}
        selectedDate={selectedDate}
        onSelectDate={(d) => setSelectedDate(d)}
        onAddTaskForDate={(d) => {
          setSelectedDate(d);
          setIsCalendarModalOpen(false);
          handleOpenAddModal(d);
        }}
        onToggleTask={handleToggleTask}
      />

      <RemindersModal
        isOpen={isRemindersModalOpen}
        onClose={() => {
          setIsRemindersModalOpen(false);
          setActiveTab('today');
        }}
        tasks={tasks}
        onToggleTask={handleToggleTask}
        onEditTask={(t) => {
          setIsRemindersModalOpen(false);
          handleOpenEditModal(t);
        }}
      />
    </>
  );
}

export default App;
