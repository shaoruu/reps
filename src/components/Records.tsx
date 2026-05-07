import type { Records as RecordsT, Streaks } from "../types";
import styles from "./Records.module.css";

interface RecordsProps {
  records: RecordsT;
  streaks: Streaks;
}

export function Records({ records, streaks }: RecordsProps) {
  const isEmpty = records.totalExams === 0;
  return (
    <section className={styles.records} aria-label="archive records">
      {isEmpty ? (
        <div className={styles.empty}>
          <span className={styles.emptyTitle}>no exams yet.</span>
          <span className={styles.emptyHint}>finish one to begin a streak</span>
        </div>
      ) : (
        <>
          <div className={styles.streaks}>
            <div className={styles.streakCell}>
              <span className={styles.streakLabel}>current streak</span>
              <span>
                <span className={styles.streakValue}>{streaks.currentDays}</span>
                <span className={styles.streakUnit}>days</span>
              </span>
            </div>
            <div className={styles.streakCell}>
              <span className={styles.streakLabel}>longest streak</span>
              <span>
                <span className={styles.streakValue}>{streaks.longestDays}</span>
                <span className={styles.streakUnit}>days</span>
              </span>
            </div>
            <div className={styles.streakCell}>
              <span className={styles.streakLabel}>days active</span>
              <span>
                <span className={styles.streakValue}>{streaks.daysActive}</span>
              </span>
            </div>
          </div>

          <dl className={styles.list}>
            <div className={styles.row}>
              <dt>exams completed</dt>
              <dd>{records.totalExams}</dd>
            </div>
            <div className={styles.row}>
              <dt>problems solved</dt>
              <dd>{records.totalSolved}</dd>
            </div>
            <div className={styles.row}>
              <dt>best per minute</dt>
              <dd>{records.bestPerMinute.toFixed(1)}</dd>
            </div>
            <div className={styles.row}>
              <dt>best in one exam</dt>
              <dd>{records.bestSolved}</dd>
            </div>
            <div className={styles.row}>
              <dt>fastest single solve</dt>
              <dd>{records.fastestSec.toFixed(2)}s</dd>
            </div>
            <div className={styles.row}>
              <dt>avg solved per exam</dt>
              <dd>{records.avgSolvedPerExam.toFixed(1)}</dd>
            </div>
          </dl>
        </>
      )}
    </section>
  );
}
