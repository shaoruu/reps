import { openDB, type DBSchema, type IDBPDatabase } from "idb";
import type { Session } from "../types";

const DB_NAME = "reps";
const DB_VERSION = 1;

interface RepsSchema extends DBSchema {
  sessions: {
    key: string;
    value: Session;
    indexes: { "by-startedAt": number };
  };
}

let dbPromise: Promise<IDBPDatabase<RepsSchema>> | null = null;

function getDb(): Promise<IDBPDatabase<RepsSchema>> {
  if (dbPromise) return dbPromise;
  dbPromise = openDB<RepsSchema>(DB_NAME, DB_VERSION, {
    upgrade(db) {
      if (!db.objectStoreNames.contains("sessions")) {
        const store = db.createObjectStore("sessions", { keyPath: "id" });
        store.createIndex("by-startedAt", "startedAt");
      }
    },
  });
  return dbPromise;
}

export async function addSession(session: Session): Promise<void> {
  const db = await getDb();
  await db.put("sessions", session);
}

export async function getAllSessions(): Promise<Session[]> {
  const db = await getDb();
  return db.getAllFromIndex("sessions", "by-startedAt");
}

export async function clearAllSessions(): Promise<void> {
  const db = await getDb();
  await db.clear("sessions");
}

export async function bulkPutSessions(sessions: Session[]): Promise<void> {
  const db = await getDb();
  const tx = db.transaction("sessions", "readwrite");
  await Promise.all(sessions.map((s) => tx.store.put(s)));
  await tx.done;
}
