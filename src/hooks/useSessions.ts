import { useCallback, useEffect, useMemo, useState } from "react";
import type { Records, Session, Streaks } from "../types";
import { addSession, bulkPutSessions, clearAllSessions, getAllSessions } from "../lib/db";
import { computeRecords } from "../lib/records";
import { computeStreaks } from "../lib/streaks";

export interface UseSessionsResult {
  sessions: Session[];
  isLoading: boolean;
  records: Records;
  streaks: Streaks;
  append: (session: Session) => Promise<void>;
  clearAll: () => Promise<void>;
  replaceAll: (sessions: Session[]) => Promise<void>;
}

function sortByStartedAt(list: Session[]): Session[] {
  return [...list].sort((a, b) => a.startedAt - b.startedAt);
}

export function useSessions(): UseSessionsResult {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    let isCancelled = false;
    void (async () => {
      try {
        const all = await getAllSessions();
        if (!isCancelled) setSessions(sortByStartedAt(all));
      } finally {
        if (!isCancelled) setIsLoading(false);
      }
    })();
    return () => {
      isCancelled = true;
    };
  }, []);

  const append = useCallback(async (session: Session) => {
    await addSession(session);
    setSessions((prev) => sortByStartedAt([...prev, session]));
  }, []);

  const clearAll = useCallback(async () => {
    await clearAllSessions();
    setSessions([]);
  }, []);

  const replaceAll = useCallback(async (incoming: Session[]) => {
    await clearAllSessions();
    if (incoming.length > 0) {
      await bulkPutSessions(incoming);
    }
    setSessions(sortByStartedAt(incoming));
  }, []);

  const records = useMemo(() => computeRecords(sessions), [sessions]);
  const streaks = useMemo(() => computeStreaks(sessions), [sessions]);

  return { sessions, isLoading, records, streaks, append, clearAll, replaceAll };
}
