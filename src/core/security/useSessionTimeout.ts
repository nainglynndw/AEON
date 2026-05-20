import { useEffect, useRef } from 'react';
import { AppState, AppStateStatus } from 'react-native';

const FOREGROUND_IDLE_MS = 5 * 60 * 1000;
const BACKGROUND_IDLE_MS = 30 * 1000;

export function useSessionTimeout(onTimeout: () => void, enabled: boolean): void {
  const idleTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const backgroundedAt = useRef<number | null>(null);

  useEffect(() => {
    if (!enabled) {
      return;
    }

    const armForegroundTimer = () => {
      if (idleTimer.current) {
        clearTimeout(idleTimer.current);
      }
      idleTimer.current = setTimeout(onTimeout, FOREGROUND_IDLE_MS);
    };

    const handleAppStateChange = (next: AppStateStatus) => {
      if (next === 'background' || next === 'inactive') {
        backgroundedAt.current = Date.now();
        if (idleTimer.current) {
          clearTimeout(idleTimer.current);
          idleTimer.current = null;
        }
      } else if (next === 'active') {
        const wentBackgroundAt = backgroundedAt.current;
        backgroundedAt.current = null;
        if (wentBackgroundAt !== null && Date.now() - wentBackgroundAt > BACKGROUND_IDLE_MS) {
          onTimeout();
          return;
        }
        armForegroundTimer();
      }
    };

    armForegroundTimer();
    const sub = AppState.addEventListener('change', handleAppStateChange);

    return () => {
      sub.remove();
      if (idleTimer.current) {
        clearTimeout(idleTimer.current);
        idleTimer.current = null;
      }
    };
  }, [enabled, onTimeout]);
}
