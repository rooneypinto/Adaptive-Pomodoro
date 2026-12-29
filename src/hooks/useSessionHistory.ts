import { useCallback, useEffect, useMemo, useState } from 'react';
import type { PostSessionFeeling, Session } from '../domain/types';
import {
  clearAllSessions,
  listSessions,
  saveSession,
} from '../services/storage';

export function useSessionHistory() {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    let active = true;
    void listSessions().then((items) => {
      if (active) {
        setSessions(items);
        setIsLoaded(true);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const recordSession = useCallback(async (session: Session) => {
    setSessions((prev) => [
      session,
      ...prev.filter((item) => item.id !== session.id),
    ]);
    await saveSession(session);
  }, []);

  const updateSessionFeeling = useCallback(
    async (sessionId: string, feeling: PostSessionFeeling) => {
      let updatedTarget: Session | null = null;
      setSessions((prev) =>
        prev.map((item) => {
          if (item.id === sessionId) {
            updatedTarget = {
              ...item,
              energia_final: feeling,
              energia_origem: 'manual',
            };
            return updatedTarget;
          }
          return item;
        }),
      );
      if (updatedTarget) {
        await saveSession(updatedTarget);
      }
    },
    [],
  );

  const updateSessionBreakDuration = useCallback(
    async (sessionId: string, breakSeconds: number) => {
      let updatedTarget: Session | null = null;
      setSessions((prev) =>
        prev.map((item) => {
          if (item.id === sessionId) {
            updatedTarget = { ...item, duracao_pausa: breakSeconds };
            return updatedTarget;
          }
          return item;
        }),
      );
      if (updatedTarget) {
        await saveSession(updatedTarget);
      }
    },
    [],
  );

  const clearHistory = useCallback(async () => {
    setSessions([]);
    await clearAllSessions();
  }, []);

  const todayStats = useMemo(() => {
    const todayKey = new Date().toISOString().slice(0, 10);
    const todaySessions = sessions.filter((s) =>
      s.timestamp.startsWith(todayKey),
    );
    const totalFocusSeconds = todaySessions.reduce(
      (acc, s) => acc + s.duracao_real,
      0,
    );
    const totalFlowSeconds = todaySessions.reduce(
      (acc, s) => acc + s.tempo_flow_extra,
      0,
    );
    return {
      count: todaySessions.length,
      totalFocusMinutes: Math.round(totalFocusSeconds / 60),
      totalFlowMinutes: Math.round(totalFlowSeconds / 60),
    };
  }, [sessions]);

  return {
    sessions,
    isLoaded,
    todayStats,
    recordSession,
    updateSessionFeeling,
    updateSessionBreakDuration,
    clearHistory,
  };
}
