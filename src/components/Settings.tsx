import type { ChangeEvent } from "react";
import type { Config, Operator } from "../types";
import {
  DURATION_PRESETS_SEC,
  OPERATORS,
  OPERATOR_LABEL,
  formatDurationLabel,
} from "../lib/config";
import styles from "./Settings.module.css";

interface SettingsProps {
  config: Config;
  onChange: (next: Config) => void;
}

const OPERATOR_GLYPH: Record<Operator, string> = {
  "+": "+",
  "-": "\u2212",
  "*": "\u00d7",
  "/": "\u00f7",
};

function clampInt(value: string, lo: number, hi: number, fallback: number): number {
  const n = Math.floor(Number(value));
  if (!Number.isFinite(n)) return fallback;
  return Math.max(lo, Math.min(hi, n));
}

export function Settings({ config, onChange }: SettingsProps) {
  const update = (mutate: (draft: Config) => void) => {
    const draft: Config = {
      ops: { ...config.ops },
      ranges: {
        "+": [...config.ranges["+"]] as [number, number],
        "-": [...config.ranges["-"]] as [number, number],
        "*": [...config.ranges["*"]] as [number, number],
        "/": [...config.ranges["/"]] as [number, number],
      },
      durationSec: config.durationSec,
    };
    mutate(draft);
    onChange(draft);
  };

  const handleToggle = (op: Operator) => (event: ChangeEvent<HTMLInputElement>) => {
    const isOn = event.target.checked;
    update((draft) => {
      draft.ops[op] = isOn;
    });
  };

  const handleRange =
    (op: Operator, index: 0 | 1) => (event: ChangeEvent<HTMLInputElement>) => {
      const value = clampInt(event.target.value, 0, 9999, config.ranges[op][index]);
      update((draft) => {
        const range: [number, number] = [...draft.ranges[op]] as [number, number];
        range[index] = value;
        if (range[1] < range[0]) range[1] = range[0];
        draft.ranges[op] = range;
      });
    };

  const handleDurationPreset = (sec: number) => () => {
    update((draft) => {
      draft.durationSec = sec;
    });
  };

  return (
    <section className={styles.settings}>
      <div className={styles.grid}>
        {OPERATORS.map((op) => {
          const isOn = config.ops[op];
          const [lo, hi] = config.ranges[op];
          return (
            <article key={op} className={styles.op} data-on={isOn}>
              <header className={styles.opHead}>
                <label className={styles.opLabel}>
                  <input
                    type="checkbox"
                    className={styles.checkbox}
                    checked={isOn}
                    onChange={handleToggle(op)}
                  />
                  {OPERATOR_LABEL[op]}
                </label>
                <span className={styles.opGlyph}>{OPERATOR_GLYPH[op]}</span>
              </header>
              <div className={styles.range}>
                <span>terms in</span>
                <input
                  className={styles.numInput}
                  type="number"
                  min={0}
                  value={lo}
                  onChange={handleRange(op, 0)}
                />
                <span className={styles.dash}>&ndash;</span>
                <input
                  className={styles.numInput}
                  type="number"
                  min={0}
                  value={hi}
                  onChange={handleRange(op, 1)}
                />
              </div>
            </article>
          );
        })}
      </div>

      <div className={styles.duration}>
        <span className={styles.durationLabel}>duration</span>
        <div className={styles.presets} role="radiogroup" aria-label="duration preset">
          {DURATION_PRESETS_SEC.map((sec) => {
            const isActive = config.durationSec === sec;
            return (
              <button
                key={sec}
                type="button"
                role="radio"
                aria-checked={isActive}
                className={styles.preset}
                data-active={isActive}
                onClick={handleDurationPreset(sec)}
              >
                {formatDurationLabel(sec)}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
