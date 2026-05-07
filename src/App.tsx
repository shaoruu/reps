import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Masthead } from "./components/Masthead";
import { LeaderRow } from "./components/LeaderRow";
import { Paper } from "./components/Paper";
import { Ledger } from "./components/Ledger";
import { Settings } from "./components/Settings";
import { Summary } from "./components/Summary";
import { Records } from "./components/Records";
import { Colophon } from "./components/Colophon";
import { Palette, type Command } from "./components/Palette";
import { Toast, type ToastTone } from "./components/Toast";
import { useConfig } from "./hooks/useConfig";
import { useGame } from "./hooks/useGame";
import { useSessions } from "./hooks/useSessions";
import { exportToFile, parseImportText } from "./lib/dataio";
import { buildShareUrl } from "./lib/url";
import type { Page, Session } from "./types";
import styles from "./App.module.css";

interface ToastState {
  tone: ToastTone;
  message: string;
  key: number;
}

function detectMetaKeyLabel(): string {
  if (typeof navigator === "undefined") return "ctrl";
  return /Mac|iPhone|iPad/i.test(navigator.platform) ? "\u2318" : "ctrl";
}

export function App() {
  const { config, setConfig } = useConfig();
  const sessionsState = useSessions();

  const handleSessionEnd = useCallback(
    (session: Session) => {
      void sessionsState.append(session);
    },
    [sessionsState],
  );

  const game = useGame({ config, onSessionEnd: handleSessionEnd });

  const [page, setPage] = useState<Page>("game");
  const [isPaletteOpen, setIsPaletteOpen] = useState<boolean>(false);
  const [answer, setAnswer] = useState<string>("");
  const [toast, setToast] = useState<ToastState | null>(null);

  const inputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const metaKeyLabel = useMemo(detectMetaKeyLabel, []);

  const showToast = useCallback((tone: ToastTone, message: string) => {
    setToast({ tone, message, key: Date.now() });
  }, []);

  const navigate = useCallback(
    (next: Page) => {
      if (game.status === "running" && next !== "game") {
        game.stop();
      }
      setPage(next);
    },
    [game],
  );

  const handleAnswerChange = useCallback(
    (next: string) => {
      setAnswer(next);
      if (game.status !== "running") return;
      const wasAccepted = game.submit(next);
      if (wasAccepted) setAnswer("");
    },
    [game],
  );

  const handlePrimary = useCallback(() => {
    if (game.status === "running") {
      game.stop();
      return;
    }
    setPage("game");
    setAnswer("");
    game.start();
    requestAnimationFrame(() => inputRef.current?.focus());
  }, [game]);

  const handleExport = useCallback(() => {
    if (sessionsState.sessions.length === 0) {
      showToast("error", "Archive is empty \u2014 nothing to export.");
      return;
    }
    exportToFile(sessionsState.sessions);
    showToast("info", `Exported ${sessionsState.sessions.length} session(s).`);
  }, [sessionsState.sessions, showToast]);

  const handleImportClick = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  const handleImportFile = useCallback(
    async (file: File) => {
      const text = await file.text();
      const result = parseImportText(text);
      if (!result.isOk || !result.sessions) {
        showToast("error", result.reason ?? "Could not read archive.");
        return;
      }
      const existingIds = new Set(sessionsState.sessions.map((s) => s.id));
      const merged = [...sessionsState.sessions];
      let added = 0;
      for (const session of result.sessions) {
        if (!existingIds.has(session.id)) {
          merged.push(session);
          added += 1;
        }
      }
      await sessionsState.replaceAll(merged);
      showToast("info", `Imported ${added} new session(s).`);
    },
    [sessionsState, showToast],
  );

  const handleCopyShareLink = useCallback(async () => {
    const url = buildShareUrl(config);
    if (!url) {
      showToast("error", "Could not build a share link.");
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      showToast("info", "Share link copied to clipboard.");
    } catch {
      window.prompt("Copy this share link:", url);
    }
  }, [config, showToast]);

  const handleClearArchive = useCallback(async () => {
    if (sessionsState.sessions.length === 0) {
      showToast("error", "Archive is already empty.");
      return;
    }
    const confirmed = window.confirm(
      `Permanently delete ${sessionsState.sessions.length} session(s)? This cannot be undone.`,
    );
    if (!confirmed) return;
    await sessionsState.clearAll();
    showToast("info", "Archive cleared.");
  }, [sessionsState, showToast]);

  const commands = useMemo<Command[]>(() => {
    const isRunning = game.status === "running";
    return [
      {
        id: "begin",
        label: isRunning ? "halt exam" : "begin exam",
        hint: isRunning ? "stop the current session" : "start a fresh timed exam",
        keys: [isRunning ? "esc" : "\u21b5"],
        keywords: "start stop run timer halt",
        run: handlePrimary,
      },
      {
        id: "go-game",
        label: "go to game",
        hint: "the exam paper",
        keywords: "play home main exam",
        run: () => navigate("game"),
      },
      {
        id: "go-records",
        label: "go to records",
        hint: "lifetime statistics & streaks",
        keywords: "history streak archive stats",
        run: () => navigate("records"),
      },
      {
        id: "go-settings",
        label: "go to settings",
        hint: "operations, ranges, duration",
        keywords: "configure operators ranges duration",
        run: () => navigate("settings"),
      },
      {
        id: "share",
        label: "copy share link",
        hint: "url with current exam settings",
        keywords: "copy link share invite friends compete url",
        run: handleCopyShareLink,
      },
      {
        id: "export",
        label: "export archive",
        hint: "download all sessions as JSON",
        keywords: "download save backup json",
        run: handleExport,
      },
      {
        id: "import",
        label: "import archive",
        hint: "merge sessions from a JSON file",
        keywords: "upload restore json load",
        run: handleImportClick,
      },
      {
        id: "clear",
        label: "clear archive",
        hint: "permanently delete all sessions",
        keywords: "wipe reset delete remove",
        run: handleClearArchive,
      },
    ];
  }, [
    game.status,
    handlePrimary,
    navigate,
    handleCopyShareLink,
    handleExport,
    handleImportClick,
    handleClearArchive,
  ]);

  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      const isMeta = event.metaKey || event.ctrlKey;
      if (isMeta && (event.key === "k" || event.key === "K")) {
        event.preventDefault();
        setIsPaletteOpen((prev) => !prev);
        return;
      }
      if (isPaletteOpen) return;
      if (event.key === "Enter" && page === "game" && game.status !== "running") {
        const target = event.target;
        const isFormField =
          target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement;
        if (isFormField) return;
        event.preventDefault();
        handlePrimary();
        return;
      }
      if (event.key === "Escape" && game.status === "running") {
        event.preventDefault();
        game.stop();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [game, handlePrimary, isPaletteOpen, page]);

  useEffect(() => {
    if (page === "game" && game.status === "running") {
      inputRef.current?.focus();
    }
  }, [page, game.status]);

  return (
    <div className={styles.shell}>
      <Masthead
        page={page}
        metaKeyLabel={metaKeyLabel}
        onNavigate={navigate}
        onOpenPalette={() => setIsPaletteOpen(true)}
      />

      <main key={page} className={styles.page}>
        {page === "game" ? (
          <>
            <LeaderRow
              remainingMs={game.remainingMs}
              durationSec={config.durationSec}
              solved={game.solved}
            />
            <Paper
              ref={inputRef}
              status={game.status}
              problem={game.problem}
              value={answer}
              onChange={handleAnswerChange}
            />
            <Ledger history={game.history} />
            {game.status === "finished" ? <Summary stats={game.stats} /> : null}
            <Colophon status={game.status} onPrimary={handlePrimary} />
          </>
        ) : null}

        {page === "records" ? (
          <Records records={sessionsState.records} streaks={sessionsState.streaks} />
        ) : null}

        {page === "settings" ? <Settings config={config} onChange={setConfig} /> : null}
      </main>

      <Palette
        isOpen={isPaletteOpen}
        commands={commands}
        onClose={() => setIsPaletteOpen(false)}
      />

      {toast ? (
        <Toast
          key={toast.key}
          tone={toast.tone}
          message={toast.message}
          onDismiss={() => setToast(null)}
        />
      ) : null}

      <input
        ref={fileInputRef}
        type="file"
        accept="application/json,.json"
        style={{ display: "none" }}
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) void handleImportFile(file);
          e.target.value = "";
        }}
      />
    </div>
  );
}
