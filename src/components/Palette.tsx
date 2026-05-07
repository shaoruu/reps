import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type KeyboardEvent,
  type MouseEvent,
} from "react";
import styles from "./Palette.module.css";

export interface Command {
  id: string;
  label: string;
  hint?: string;
  keys?: string[];
  isDisabled?: boolean;
  keywords?: string;
  run: () => void | Promise<void>;
}

interface PaletteProps {
  isOpen: boolean;
  onClose: () => void;
  commands: Command[];
}

const META_LABEL = typeof navigator !== "undefined" && /Mac/i.test(navigator.platform)
  ? "\u2318"
  : "ctrl";

function score(query: string, command: Command): number {
  if (query === "") return 1;
  const haystack = `${command.label} ${command.hint ?? ""} ${command.keywords ?? ""}`.toLowerCase();
  const q = query.toLowerCase();
  if (haystack.includes(q)) return 2;
  let i = 0;
  for (const ch of haystack) {
    if (ch === q[i]) i += 1;
    if (i === q.length) return 1;
  }
  return 0;
}

export function Palette({ isOpen, onClose, commands }: PaletteProps) {
  const [query, setQuery] = useState<string>("");
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setQuery("");
      setActiveIndex(0);
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [isOpen]);

  const filtered = useMemo(() => {
    return commands
      .map((c) => ({ command: c, s: score(query, c) }))
      .filter((entry) => entry.s > 0)
      .sort((a, b) => b.s - a.s)
      .map((entry) => entry.command);
  }, [commands, query]);

  useEffect(() => {
    if (activeIndex >= filtered.length) {
      setActiveIndex(filtered.length === 0 ? 0 : filtered.length - 1);
    }
  }, [activeIndex, filtered.length]);

  const runCommand = useCallback(
    async (command: Command) => {
      if (command.isDisabled) return;
      onClose();
      await command.run();
    },
    [onClose],
  );

  const handleKeyDown = useCallback(
    (event: KeyboardEvent<HTMLDivElement>) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key === "ArrowDown") {
        event.preventDefault();
        setActiveIndex((idx) => (filtered.length === 0 ? 0 : (idx + 1) % filtered.length));
        return;
      }
      if (event.key === "ArrowUp") {
        event.preventDefault();
        setActiveIndex((idx) =>
          filtered.length === 0 ? 0 : (idx - 1 + filtered.length) % filtered.length,
        );
        return;
      }
      if (event.key === "Enter") {
        event.preventDefault();
        const command = filtered[activeIndex];
        if (command) void runCommand(command);
      }
    },
    [filtered, activeIndex, onClose, runCommand],
  );

  const handleScrimClick = useCallback(
    (event: MouseEvent<HTMLDivElement>) => {
      if (event.target === event.currentTarget) onClose();
    },
    [onClose],
  );

  if (!isOpen) return null;

  return (
    <div
      className={styles.scrim}
      role="dialog"
      aria-modal="true"
      aria-label="command palette"
      onClick={handleScrimClick}
      onKeyDown={handleKeyDown}
    >
      <div className={styles.panel}>
        <div className={styles.bar}>
          <span className={styles.glyph}>&#x2756;</span>
          <input
            ref={inputRef}
            className={styles.input}
            type="text"
            placeholder={"search the archive\u2026"}
            value={query}
            onChange={(e: ChangeEvent<HTMLInputElement>) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            spellCheck={false}
            autoComplete="off"
          />
          <span className={styles.hint}>esc to close</span>
        </div>

        <ul className={styles.list} role="listbox">
          {filtered.length === 0 ? (
            <li className={styles.empty}>nothing matches.</li>
          ) : (
            filtered.map((command, idx) => {
              const isActive = idx === activeIndex;
              return (
                <li
                  key={command.id}
                  className={styles.item}
                  data-active={isActive}
                  data-disabled={command.isDisabled === true}
                  role="option"
                  aria-selected={isActive}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => void runCommand(command)}
                >
                  <div className={styles.itemMain}>
                    <span className={styles.itemLabel}>{command.label}</span>
                    {command.hint ? <span className={styles.itemHint}>{command.hint}</span> : null}
                  </div>
                  {command.keys && command.keys.length > 0 ? (
                    <span className={styles.itemKey}>
                      {command.keys.map((k, i) => (
                        <kbd key={i}>{k}</kbd>
                      ))}
                    </span>
                  ) : null}
                </li>
              );
            })
          )}
        </ul>

        <div className={styles.foot}>
          <span>
            <kbd>{META_LABEL}</kbd> <kbd>k</kbd> &nbsp;palette
          </span>
          <span>
            <kbd>&uarr;</kbd>&nbsp;<kbd>&darr;</kbd>&nbsp;move &middot; <kbd>&crarr;</kbd>&nbsp;run
          </span>
        </div>
      </div>
    </div>
  );
}
