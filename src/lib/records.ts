import type { Records, Session } from "../types";

export function computeRecords(sessions: Session[]): Records {
  const completed = sessions.filter((s) => s.isCompleted);
  if (completed.length === 0) {
    return {
      totalExams: 0,
      totalSolved: 0,
      bestPerMinute: 0,
      bestSolved: 0,
      fastestSec: 0,
      avgSolvedPerExam: 0,
    };
  }

  let totalSolved = 0;
  let bestSolved = 0;
  let bestPerMinute = 0;
  let fastestMs = Infinity;

  for (const session of completed) {
    const solved = session.solves.length;
    totalSolved += solved;
    if (solved > bestSolved) bestSolved = solved;
    const minutes = session.durationSec / 60;
    if (minutes > 0) {
      const perMinute = solved / minutes;
      if (perMinute > bestPerMinute) bestPerMinute = perMinute;
    }
    for (const solve of session.solves) {
      if (solve.ms < fastestMs) fastestMs = solve.ms;
    }
  }

  return {
    totalExams: completed.length,
    totalSolved,
    bestPerMinute,
    bestSolved,
    fastestSec: fastestMs === Infinity ? 0 : fastestMs / 1000,
    avgSolvedPerExam: totalSolved / completed.length,
  };
}
