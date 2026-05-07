import type { ExportPayload, Operator, Session, Solve } from "../types";
import { OPERATORS } from "./config";

export function buildExportPayload(sessions: Session[]): ExportPayload {
  return {
    schema: "reps.export",
    version: 1,
    exportedAt: Date.now(),
    sessions,
  };
}

export function exportToFile(sessions: Session[]): void {
  if (typeof window === "undefined") return;
  const payload = buildExportPayload(sessions);
  const json = JSON.stringify(payload, null, 2);
  const blob = new Blob([json], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const stamp = new Date(payload.exportedAt)
    .toISOString()
    .replace(/[:.]/g, "-")
    .replace(/T/, "_")
    .replace(/Z$/, "");
  const filename = `reps_${stamp}.json`;
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 0);
}

export interface ImportResult {
  isOk: boolean;
  reason?: string;
  sessions?: Session[];
}

function isOperator(value: string): value is Operator {
  return (OPERATORS as readonly string[]).includes(value);
}

interface UnknownObject {
  [key: string]: unknown;
}

function asObject(value: unknown): UnknownObject | null {
  return typeof value === "object" && value !== null ? (value as UnknownObject) : null;
}

function asNumber(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

function asString(value: unknown): string | null {
  return typeof value === "string" ? value : null;
}

function asBoolean(value: unknown): boolean | null {
  return typeof value === "boolean" ? value : null;
}

function parseSolve(raw: unknown): Solve | null {
  const obj = asObject(raw);
  if (!obj) return null;
  const text = asString(obj.text);
  const op = asString(obj.op);
  const answer = asNumber(obj.answer);
  const ms = asNumber(obj.ms);
  if (text === null || op === null || !isOperator(op) || answer === null || ms === null) return null;
  return { text, op, answer, ms };
}

function parseSession(raw: unknown): Session | null {
  const obj = asObject(raw);
  if (!obj) return null;
  const id = asString(obj.id);
  const startedAt = asNumber(obj.startedAt);
  const finishedAt = asNumber(obj.finishedAt);
  const durationSec = asNumber(obj.durationSec);
  const isCompleted = asBoolean(obj.isCompleted);
  const solvesRaw = obj.solves;
  const configRaw = asObject(obj.configSnapshot);

  if (
    id === null ||
    startedAt === null ||
    finishedAt === null ||
    durationSec === null ||
    isCompleted === null ||
    !Array.isArray(solvesRaw) ||
    !configRaw
  ) {
    return null;
  }

  const solves: Solve[] = [];
  for (const r of solvesRaw) {
    const s = parseSolve(r);
    if (!s) return null;
    solves.push(s);
  }

  // Trust configSnapshot shape softly: missing entries fall back to defaults.
  // We import as Session even if configSnapshot is partial; the app reads it only
  // for analysis/display, never as the active config.
  return {
    id,
    startedAt,
    finishedAt,
    durationSec,
    isCompleted,
    solves,
    configSnapshot: configRaw as unknown as Session["configSnapshot"],
  };
}

export function parseImportText(text: string): ImportResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    return { isOk: false, reason: "Not valid JSON." };
  }
  const obj = asObject(parsed);
  if (!obj) return { isOk: false, reason: "Top-level value must be an object." };
  if (obj.schema !== "reps.export") {
    return { isOk: false, reason: "Schema marker missing or unrecognized." };
  }
  if (!Array.isArray(obj.sessions)) {
    return { isOk: false, reason: "Field `sessions` must be an array." };
  }
  const out: Session[] = [];
  for (const raw of obj.sessions) {
    const s = parseSession(raw);
    if (!s) return { isOk: false, reason: "Malformed session in archive." };
    out.push(s);
  }
  return { isOk: true, sessions: out };
}
