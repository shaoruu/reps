import type { Config, Operator, Problem } from "../types";
import { OPERATORS } from "./config";

function randInt(lo: number, hi: number): number {
  const a = Math.min(lo, hi);
  const b = Math.max(lo, hi);
  return Math.floor(Math.random() * (b - a + 1)) + a;
}

function pickOperator(config: Config): Operator {
  const enabled = OPERATORS.filter((op) => config.ops[op]);
  const pool = enabled.length > 0 ? enabled : OPERATORS;
  return pool[Math.floor(Math.random() * pool.length)];
}

export function nextProblem(config: Config): Problem {
  const op = pickOperator(config);
  const [lo, hi] = config.ranges[op];

  if (op === "+") {
    const a = randInt(lo, hi);
    const b = randInt(lo, hi);
    return { op, text: `${a} + ${b}`, answer: a + b };
  }
  if (op === "-") {
    const a = randInt(lo, hi);
    const b = randInt(lo, hi);
    return { op, text: `${a + b} \u2212 ${a}`, answer: b };
  }
  if (op === "*") {
    const a = randInt(lo, hi);
    const b = randInt(lo, hi);
    return { op, text: `${a} \u00d7 ${b}`, answer: a * b };
  }
  const a = randInt(lo, hi);
  const b = randInt(lo, hi);
  return { op, text: `${a * b} \u00f7 ${a}`, answer: b };
}
