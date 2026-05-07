import type { Solve } from "../types";
import styles from "./Ledger.module.css";

interface LedgerProps {
  history: Solve[];
}

const VISIBLE = 5;
const FAST_THRESHOLD_MS = 1500;

export function Ledger({ history }: LedgerProps) {
  const tail = history.slice(-VISIBLE).reverse();

  return (
    <section className={styles.ledger} aria-label="recent solves">
      <div className={styles.head}>
        <span>&para; recent</span>
        <span>seconds</span>
      </div>
      <ol className={styles.list}>
        {tail.length === 0 ? (
          <li className={styles.empty}>&mdash;</li>
        ) : (
          tail.map((solve, idx) => {
            const seconds = (solve.ms / 1000).toFixed(2);
            return (
              <li key={`${idx}-${solve.text}`} className={styles.row}>
                <span className={styles.text}>{solve.text}</span>
                <span
                  className={styles.ms}
                  data-fast={solve.ms <= FAST_THRESHOLD_MS}
                >
                  {seconds}
                </span>
              </li>
            );
          })
        )}
      </ol>
    </section>
  );
}
