export type Operator = "+" | "-" | "*" | "/";

export type Range = readonly [number, number];

export interface Config {
  ops: Record<Operator, boolean>;
  ranges: Record<Operator, Range>;
  durationSec: number;
}

export interface Problem {
  text: string;
  answer: number;
  op: Operator;
}

export interface Solve {
  text: string;
  op: Operator;
  answer: number;
  ms: number;
}

export type GameStatus = "idle" | "running" | "finished";

export type Page = "game" | "records" | "settings";

export interface SessionStats {
  solved: number;
  perMinute: number;
  avgSec: number;
  fastestSec: number;
}

export interface Session {
  id: string;
  startedAt: number;
  finishedAt: number;
  durationSec: number;
  isCompleted: boolean;
  configSnapshot: Config;
  solves: Solve[];
}

export interface Records {
  totalExams: number;
  totalSolved: number;
  bestPerMinute: number;
  bestSolved: number;
  fastestSec: number;
  avgSolvedPerExam: number;
}

export interface Streaks {
  currentDays: number;
  longestDays: number;
  daysActive: number;
}

export interface ExportPayload {
  schema: "reps.export";
  version: 1;
  exportedAt: number;
  sessions: Session[];
}
