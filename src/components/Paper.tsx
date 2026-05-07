import { forwardRef } from "react";
import type { ChangeEvent } from "react";
import type { GameStatus, Problem } from "../types";
import styles from "./Paper.module.css";

interface PaperProps {
  status: GameStatus;
  problem: Problem | null;
  value: string;
  onChange: (next: string) => void;
}

export const Paper = forwardRef<HTMLInputElement, PaperProps>(function Paper(
  { status, problem, value, onChange },
  ref,
) {
  const isRunning = status === "running";
  const questionText = problem?.text ?? "\u2014   \u2014";
  const dataState = isRunning ? "active" : "idle";

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    onChange(event.target.value);
  };

  return (
    <section className={styles.paper}>
      <div className={styles.problem}>
        <span
          key={problem?.text ?? "empty"}
          className={styles.question}
          data-state={dataState}
        >
          {questionText}
        </span>
        <span className={styles.equals}>=</span>
        <span className={styles.answerWrap}>
          <input
            ref={ref}
            className={styles.answer}
            type="text"
            inputMode="numeric"
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            aria-label="answer"
            value={value}
            onChange={handleChange}
            disabled={!isRunning}
            placeholder="?"
          />
          <span className={styles.answerRule} aria-hidden="true" />
        </span>
      </div>
    </section>
  );
});
