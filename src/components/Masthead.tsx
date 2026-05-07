import type { Page } from "../types";
import styles from "./Masthead.module.css";

interface MastheadProps {
  page: Page;
  metaKeyLabel: string;
  onNavigate: (page: Page) => void;
  onOpenPalette: () => void;
}

const PAGES: readonly { id: Page; label: string }[] = [
  { id: "game", label: "game" },
  { id: "records", label: "records" },
  { id: "settings", label: "settings" },
] as const;

export function Masthead({ page, metaKeyLabel, onNavigate, onOpenPalette }: MastheadProps) {
  return (
    <header className={styles.masthead}>
      <button
        type="button"
        className={styles.mark}
        onClick={() => onNavigate("game")}
        aria-label="reps home"
      >
        <span className={styles.glyph}>&sect;</span>
        <span className={styles.name}>reps</span>
      </button>
      <nav className={styles.meta} aria-label="primary">
        {PAGES.map((p) => (
          <button
            key={p.id}
            type="button"
            className={styles.link}
            data-active={page === p.id}
            onClick={() => onNavigate(p.id)}
          >
            {p.label}
          </button>
        ))}
        <span className={styles.spacer} aria-hidden="true" />
        <button type="button" className={styles.link} onClick={onOpenPalette} title="command palette">
          {metaKeyLabel}k
        </button>
      </nav>
    </header>
  );
}
