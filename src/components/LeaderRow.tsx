import styles from "./LeaderRow.module.css";

interface LeaderRowProps {
  remainingMs: number;
  durationSec: number;
  solved: number;
}

function pad2(n: number): string {
  return n.toString().padStart(2, "0");
}

export function LeaderRow({ remainingMs, durationSec, solved }: LeaderRowProps) {
  const seconds = Math.ceil(remainingMs / 1000);
  const totalMs = durationSec * 1000;
  const fraction = totalMs > 0 ? Math.max(0, Math.min(1, remainingMs / totalMs)) : 0;
  const isDanger = remainingMs > 0 && remainingMs <= 10_000;

  return (
    <section className={`${styles.row} ${isDanger ? styles.danger : ""}`}>
      <div className={styles.cell}>
        <span className={styles.label}>time</span>
        <span className={styles.value}>{pad2(seconds)}</span>
        <span className={styles.unit}>sec</span>
      </div>
      <div className={styles.bar} aria-hidden="true">
        <div
          className={styles.barFill}
          style={{ transform: `scaleX(${fraction})` }}
        />
      </div>
      <div className={`${styles.cell} ${styles.cellRight}`}>
        <span className={styles.value}>{pad2(solved)}</span>
        <span className={styles.label}>solved</span>
      </div>
    </section>
  );
}
