import { useCallback, useEffect, useRef, useState } from "react";
import type { Config, GameStatus, Problem, Session, SessionStats, Solve } from "../types";
import { cloneConfig } from "../lib/config";
import { nextProblem } from "../lib/problem";

export interface UseGameOptions {
  config: Config;
  onSessionEnd?: (session: Session) => void;
}

export interface UseGameResult {
  status: GameStatus;
  problem: Problem | null;
  remainingMs: number;
  solved: number;
  history: Solve[];
  stats: SessionStats;
  start: () => void;
  stop: () => void;
  submit: (raw: string) => boolean;
}

const TICK_INTERVAL_MS = 100;

interface CurrentSession {
  id: string;
  startedAt: number;
  configSnapshot: Config;
  endsAt: number;
}

function generateId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `s_${Math.random().toString(36).slice(2)}_${Date.now().toString(36)}`;
}

function computeStats(history: Solve[], durationSec: number): SessionStats {
  const solved = history.length;
  if (solved === 0) {
    return { solved: 0, perMinute: 0, avgSec: 0, fastestSec: 0 };
  }
  const totalMs = history.reduce((sum, s) => sum + s.ms, 0);
  const fastestMs = history.reduce((min, s) => (s.ms < min ? s.ms : min), Infinity);
  const minutes = durationSec / 60;
  return {
    solved,
    perMinute: solved / minutes,
    avgSec: totalMs / solved / 1000,
    fastestSec: fastestMs / 1000,
  };
}

export function useGame({ config, onSessionEnd }: UseGameOptions): UseGameResult {
  const [status, setStatus] = useState<GameStatus>("idle");
  const [problem, setProblem] = useState<Problem | null>(null);
  const [remainingMs, setRemainingMs] = useState<number>(config.durationSec * 1000);
  const [history, setHistory] = useState<Solve[]>([]);

  const sessionRef = useRef<CurrentSession | null>(null);
  const historyRef = useRef<Solve[]>([]);
  const problemStartRef = useRef<number>(0);
  const tickIdRef = useRef<number | null>(null);

  const onSessionEndRef = useRef(onSessionEnd);
  useEffect(() => {
    onSessionEndRef.current = onSessionEnd;
  }, [onSessionEnd]);

  const clearTicker = useCallback(() => {
    if (tickIdRef.current !== null) {
      window.clearInterval(tickIdRef.current);
      tickIdRef.current = null;
    }
  }, []);

  const endSession = useCallback(
    (isCompleted: boolean) => {
      clearTicker();
      const current = sessionRef.current;
      if (!current) return;
      const finishedAt = Date.now();
      const session: Session = {
        id: current.id,
        startedAt: current.startedAt,
        finishedAt,
        durationSec: current.configSnapshot.durationSec,
        isCompleted,
        configSnapshot: current.configSnapshot,
        solves: [...historyRef.current],
      };
      sessionRef.current = null;
      onSessionEndRef.current?.(session);
      setStatus("finished");
    },
    [clearTicker],
  );

  const stop = useCallback(() => {
    if (sessionRef.current === null) return;
    endSession(false);
  }, [endSession]);

  useEffect(() => () => clearTicker(), [clearTicker]);

  useEffect(() => {
    if (status === "running" && remainingMs <= 0) {
      endSession(true);
    }
  }, [status, remainingMs, endSession]);

  useEffect(() => {
    if (status === "idle") {
      setRemainingMs(config.durationSec * 1000);
    }
  }, [config.durationSec, status]);

  const start = useCallback(() => {
    clearTicker();
    const now = performance.now();
    const startedAt = Date.now();
    const snapshot = cloneConfig(config);
    sessionRef.current = {
      id: generateId(),
      startedAt,
      configSnapshot: snapshot,
      endsAt: now + snapshot.durationSec * 1000,
    };
    historyRef.current = [];
    problemStartRef.current = now;
    setHistory([]);
    setProblem(nextProblem(snapshot));
    setRemainingMs(snapshot.durationSec * 1000);
    setStatus("running");

    tickIdRef.current = window.setInterval(() => {
      const session = sessionRef.current;
      if (!session) return;
      const left = session.endsAt - performance.now();
      setRemainingMs(left > 0 ? left : 0);
    }, TICK_INTERVAL_MS);
  }, [clearTicker, config]);

  const submit = useCallback(
    (raw: string): boolean => {
      if (status !== "running" || problem === null || sessionRef.current === null) return false;
      const trimmed = raw.trim();
      if (trimmed === "" || trimmed === "-") return false;
      const value = Number(trimmed);
      if (!Number.isFinite(value)) return false;
      if (value !== problem.answer) return false;

      const now = performance.now();
      const ms = now - problemStartRef.current;
      problemStartRef.current = now;
      const solve: Solve = {
        text: problem.text,
        op: problem.op,
        answer: problem.answer,
        ms,
      };
      historyRef.current = [...historyRef.current, solve];
      setHistory(historyRef.current);
      setProblem(nextProblem(sessionRef.current.configSnapshot));
      return true;
    },
    [problem, status],
  );

  return {
    status,
    problem,
    remainingMs,
    solved: history.length,
    history,
    stats: computeStats(history, config.durationSec),
    start,
    stop,
    submit,
  };
}
