import { useEffect } from "react";
import styles from "./Toast.module.css";

export type ToastTone = "info" | "error";

interface ToastProps {
  tone: ToastTone;
  message: string;
  onDismiss: () => void;
}

export function Toast({ tone, message, onDismiss }: ToastProps) {
  useEffect(() => {
    const id = window.setTimeout(onDismiss, 3200);
    return () => window.clearTimeout(id);
  }, [onDismiss]);

  return (
    <div className={styles.toast} role="status">
      <em>{tone === "error" ? "Notice." : "Logged."}</em>
      {message}
    </div>
  );
}
