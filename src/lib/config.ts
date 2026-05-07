import type { Config, Operator } from "../types";

export const STORAGE_KEY = "reps.config.v1";

export const OPERATORS: readonly Operator[] = ["+", "-", "*", "/"] as const;

export const OPERATOR_LABEL: Record<Operator, string> = {
  "+": "addition",
  "-": "subtraction",
  "*": "multiplication",
  "/": "division",
};

export const DURATION_PRESETS_SEC: readonly number[] = [30, 60, 120, 300] as const;

export function formatDurationLabel(sec: number): string {
  if (sec < 60) return `${sec}s`;
  if (sec % 60 === 0) return `${sec / 60}m`;
  return `${(sec / 60).toFixed(1)}m`;
}

export const DEFAULT_CONFIG: Config = {
  ops: { "+": true, "-": true, "*": true, "/": true },
  ranges: {
    "+": [2, 100],
    "-": [2, 100],
    "*": [2, 12],
    "/": [2, 12],
  },
  durationSec: 60,
};

interface StoredConfig {
  ops?: Partial<Record<Operator, boolean>>;
  ranges?: Partial<Record<Operator, [number, number]>>;
  durationSec?: number;
}

export function loadConfig(): Config {
  if (typeof window === "undefined") return cloneConfig(DEFAULT_CONFIG);
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return cloneConfig(DEFAULT_CONFIG);
    const parsed = JSON.parse(raw) as StoredConfig;
    if (typeof parsed !== "object" || parsed === null) return cloneConfig(DEFAULT_CONFIG);
    return {
      ops: { ...DEFAULT_CONFIG.ops, ...(parsed.ops ?? {}) },
      ranges: { ...DEFAULT_CONFIG.ranges, ...(parsed.ranges ?? {}) },
      durationSec: parsed.durationSec ?? DEFAULT_CONFIG.durationSec,
    };
  } catch {
    return cloneConfig(DEFAULT_CONFIG);
  }
}

export function saveConfig(config: Config): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
}

export function cloneConfig(config: Config): Config {
  return {
    ops: { ...config.ops },
    ranges: {
      "+": [...config.ranges["+"]] as [number, number],
      "-": [...config.ranges["-"]] as [number, number],
      "*": [...config.ranges["*"]] as [number, number],
      "/": [...config.ranges["/"]] as [number, number],
    },
    durationSec: config.durationSec,
  };
}
