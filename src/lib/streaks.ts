import type { Session, Streaks } from "../types";

const MS_PER_DAY = 86_400_000;

export function localDayKey(ms: number): string {
  const d = new Date(ms);
  const y = d.getFullYear();
  const m = (d.getMonth() + 1).toString().padStart(2, "0");
  const day = d.getDate().toString().padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function dayDistance(earlierKey: string, laterKey: string): number {
  const a = new Date(`${earlierKey}T00:00:00`).getTime();
  const b = new Date(`${laterKey}T00:00:00`).getTime();
  return Math.round((b - a) / MS_PER_DAY);
}

export function computeStreaks(sessions: Session[]): Streaks {
  const days = Array.from(
    new Set(sessions.filter((s) => s.isCompleted).map((s) => localDayKey(s.startedAt))),
  ).sort();

  if (days.length === 0) {
    return { currentDays: 0, longestDays: 0, daysActive: 0 };
  }

  let longest = 1;
  let run = 1;
  for (let i = 1; i < days.length; i += 1) {
    const gap = dayDistance(days[i - 1], days[i]);
    if (gap === 1) {
      run += 1;
      if (run > longest) longest = run;
    } else {
      run = 1;
    }
  }

  const todayKey = localDayKey(Date.now());
  const lastIdx = days.length - 1;
  const lastDay = days[lastIdx];
  const distanceFromToday = dayDistance(lastDay, todayKey);

  let current = 0;
  if (distanceFromToday <= 1) {
    current = 1;
    for (let i = lastIdx - 1; i >= 0; i -= 1) {
      if (dayDistance(days[i], days[i + 1]) === 1) {
        current += 1;
      } else {
        break;
      }
    }
  }

  return { currentDays: current, longestDays: longest, daysActive: days.length };
}
