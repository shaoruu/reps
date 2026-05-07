import type { Config, Operator } from "../types";
import { DEFAULT_CONFIG, OPERATORS, cloneConfig } from "./config";

const OP_LETTER: Record<Operator, string> = {
  "+": "a",
  "-": "s",
  "*": "m",
  "/": "d",
};

const LETTER_OP: Record<string, Operator> = {
  a: "+",
  s: "-",
  m: "*",
  d: "/",
};

const MIN_DURATION = 10;
const MAX_DURATION = 3600;
const MIN_RANGE = 0;
const MAX_RANGE = 9999;

function clampInt(value: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, Math.floor(value)));
}

export function serializeConfigToQuery(config: Config): string {
  const params = new URLSearchParams();
  params.set("t", String(config.durationSec));
  const enabledLetters = OPERATORS.filter((op) => config.ops[op])
    .map((op) => OP_LETTER[op])
    .join("");
  params.set("o", enabledLetters);
  for (const op of OPERATORS) {
    const [lo, hi] = config.ranges[op];
    params.set(OP_LETTER[op], `${lo}-${hi}`);
  }
  return params.toString();
}

export function parseConfigFromQuery(search: string): Config | null {
  if (!search) return null;
  const params = new URLSearchParams(search.startsWith("?") ? search.slice(1) : search);
  if (Array.from(params.keys()).length === 0) return null;

  const draft = cloneConfig(DEFAULT_CONFIG);
  let didApply = false;

  const t = params.get("t");
  if (t !== null) {
    const n = Number(t);
    if (Number.isFinite(n)) {
      draft.durationSec = clampInt(n, MIN_DURATION, MAX_DURATION);
      didApply = true;
    }
  }

  const o = params.get("o");
  if (o !== null) {
    const next: Record<Operator, boolean> = { "+": false, "-": false, "*": false, "/": false };
    for (const ch of o) {
      const op = LETTER_OP[ch];
      if (op) next[op] = true;
    }
    if (OPERATORS.some((op) => next[op])) {
      draft.ops = next;
      didApply = true;
    }
  }

  for (const op of OPERATORS) {
    const raw = params.get(OP_LETTER[op]);
    if (raw === null) continue;
    const match = raw.match(/^(-?\d+)-(-?\d+)$/);
    if (!match) continue;
    const a = Number(match[1]);
    const b = Number(match[2]);
    if (!Number.isFinite(a) || !Number.isFinite(b)) continue;
    const lo = clampInt(Math.min(a, b), MIN_RANGE, MAX_RANGE);
    const hi = clampInt(Math.max(a, b), MIN_RANGE, MAX_RANGE);
    draft.ranges[op] = [lo, hi];
    didApply = true;
  }

  return didApply ? draft : null;
}

export function applyConfigToUrl(config: Config): void {
  if (typeof window === "undefined") return;
  const query = serializeConfigToQuery(config);
  const url = `${window.location.pathname}?${query}${window.location.hash}`;
  window.history.replaceState(null, "", url);
}

export function buildShareUrl(config: Config): string {
  if (typeof window === "undefined") return "";
  const query = serializeConfigToQuery(config);
  return `${window.location.origin}${window.location.pathname}?${query}`;
}
