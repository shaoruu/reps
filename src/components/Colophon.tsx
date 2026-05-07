import type { GameStatus } from "../types";
import styles from "./Colophon.module.css";

interface ColophonProps {
  status: GameStatus;
  onPrimary: () => void;
}

export function Colophon({ status, onPrimary }: ColophonProps) {
  const isRunning = status === "running";
  const label = isRunning ? "halt" : status === "finished" ? "again" : "begin";
  const keyHint = isRunning ? "esc" : "\u21b5";

  return (
    <footer className={styles.colophon}>
      <button
        type="button"
        className={styles.button}
        data-running={isRunning}
        onClick={onPrimary}
      >
        <span className={styles.label}>{label}</span>
        <span className={styles.key}>{keyHint}</span>
      </button>
    </footer>
  );
}
