import type { SessionStats } from "../types";
import styles from "./Summary.module.css";

interface SummaryProps {
  stats: SessionStats;
}

export function Summary({ stats }: SummaryProps) {
  return (
    <section className={styles.summary}>
      <dl className={styles.list}>
        <div className={styles.item}>
          <dt>solved</dt>
          <dd>{stats.solved}</dd>
        </div>
        <div className={styles.item}>
          <dt>per minute</dt>
          <dd>{stats.perMinute.toFixed(1)}</dd>
        </div>
        <div className={styles.item}>
          <dt>average</dt>
          <dd>{stats.avgSec.toFixed(2)}s</dd>
        </div>
        <div className={styles.item}>
          <dt>fastest</dt>
          <dd>{stats.fastestSec.toFixed(2)}s</dd>
        </div>
      </dl>
    </section>
  );
}
