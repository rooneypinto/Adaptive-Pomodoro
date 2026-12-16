import { useCallback, useEffect, useState } from 'react';
import type { ParkedThought } from '../domain/types';

const PARKING_LOT_KEY = 'pomodoro_adaptativo_parking_lot_v1';

function readStoredThoughts(): ParkedThought[] {
  try {
    const raw = localStorage.getItem(PARKING_LOT_KEY);
    return raw ? (JSON.parse(raw) as ParkedThought[]) : [];
  } catch {
    return [];
  }
}

export function useParkingLot() {
  const [thoughts, setThoughts] = useState<ParkedThought[]>(() =>
    readStoredThoughts(),
  );

  useEffect(() => {
    try {
      localStorage.setItem(PARKING_LOT_KEY, JSON.stringify(thoughts));
    } catch {
      // Ignore storage errors
    }
  }, [thoughts]);

  const addThought = useCallback((rawText: string) => {
    const text = rawText.trim();
    if (!text) return;
    const item: ParkedThought = {
      id:
        typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
          ? crypto.randomUUID()
          : `thought-${Date.now()}`,
      text,
      done: false,
      createdAt: new Date().toISOString(),
    };
    setThoughts((prev) => [item, ...prev]);
  }, []);

  const toggleThought = useCallback((id: string) => {
    setThoughts((prev) =>
      prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t)),
    );
  }, []);

  const removeThought = useCallback((id: string) => {
    setThoughts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const clearDone = useCallback(() => {
    setThoughts((prev) => prev.filter((t) => !t.done));
  }, []);

  return {
    thoughts,
    pendingCount: thoughts.filter((t) => !t.done).length,
    addThought,
    toggleThought,
    removeThought,
    clearDone,
  };
}
