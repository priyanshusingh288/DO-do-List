import { useEffect, useRef, useState } from 'react';

const DEFAULT_DURATION_SECONDS = 25 * 60;

export function usePomodoroTimer(initialSeconds: number = DEFAULT_DURATION_SECONDS) {
  const [remainingSeconds, setRemainingSeconds] = useState(initialSeconds);
  const [isRunning, setIsRunning] = useState(false);
  const endTimestampRef = useRef<number | null>(null);

  useEffect(() => {
    if (!isRunning) return;

    const tick = () => {
      if (endTimestampRef.current === null) return;
      const diffMs = endTimestampRef.current - Date.now();
      const nextSeconds = Math.max(0, Math.ceil(diffMs / 1000));
      setRemainingSeconds(nextSeconds);
      if (nextSeconds <= 0) {
        endTimestampRef.current = null;
        setIsRunning(false);
      }
    };

    tick();
    const id = window.setInterval(tick, 250);
    return () => window.clearInterval(id);
  }, [isRunning]);

  const toggle = () => {
    if (isRunning) {
      if (endTimestampRef.current !== null) {
        const diffMs = endTimestampRef.current - Date.now();
        setRemainingSeconds(Math.max(0, Math.ceil(diffMs / 1000)));
      }
      endTimestampRef.current = null;
      setIsRunning(false);
      return;
    }

    const baseSeconds = remainingSeconds > 0 ? remainingSeconds : initialSeconds;
    endTimestampRef.current = Date.now() + baseSeconds * 1000;
    setRemainingSeconds(baseSeconds);
    setIsRunning(true);
  };

  const reset = () => {
    endTimestampRef.current = null;
    setIsRunning(false);
    setRemainingSeconds(initialSeconds);
  };

  return {
    remainingSeconds,
    totalSeconds: initialSeconds,
    isRunning,
    toggle,
    reset,
  };
}
