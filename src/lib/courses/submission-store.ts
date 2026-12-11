export type JudgeVerdict = "AC" | "WA" | "TLE" | "RE" | "CE";

export interface PerTestResult {
  testId: string;
  label: string;
  hidden: boolean;
  verdict: JudgeVerdict;
  runtimeMs: number;
  actualOutput?: string;
  expectedOutput?: string;
  error?: string;
}

export interface SubmissionRecord {
  id: string;
  questionId: string;
  lessonId: string;
  language: "python" | "cpp" | "javascript";
  code: string;
  verdict: JudgeVerdict;
  results: PerTestResult[];
  runtimeMs: number;
  timestamp: string;
}

export interface SubmissionStore {
  save(record: SubmissionRecord): Promise<void>;
  listByQuestion(questionId: string): Promise<SubmissionRecord[]>;
}

const DB_NAME = "synapseml_submissions_v1";
const STORE_NAME = "submissions";

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, { keyPath: "id" });
        store.createIndex("by_question", "questionId", { unique: false });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export class LocalSubmissionStore implements SubmissionStore {
  async save(record: SubmissionRecord): Promise<void> {
    if (typeof indexedDB === "undefined") return;
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      tx.objectStore(STORE_NAME).put(record);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }

  async listByQuestion(questionId: string): Promise<SubmissionRecord[]> {
    if (typeof indexedDB === "undefined") return [];
    const db = await openDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readonly");
      const idx = tx.objectStore(STORE_NAME).index("by_question");
      const req = idx.getAll(questionId);
      req.onsuccess = () => {
        const rows = (req.result as SubmissionRecord[]) || [];
        resolve(rows.sort((a, b) => b.timestamp.localeCompare(a.timestamp)));
      };
      req.onerror = () => reject(req.error);
    });
  }
}

const OUTBOX_KEY = "synapseml_submission_outbox";

export class RemoteSubmissionStore implements SubmissionStore {
  private local = new LocalSubmissionStore();
  private endpoint: string;

  constructor(endpoint: string) {
    this.endpoint = endpoint;
  }

  async save(record: SubmissionRecord): Promise<void> {
    await this.local.save(record);
    try {
      if (!this.endpoint) throw new Error("SUBMISSIONS_API_URL not configured");
      const res = await fetch(this.endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(record),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
    } catch {
      // Queue in outbox for retry when online / endpoint configured
      try {
        const raw = localStorage.getItem(OUTBOX_KEY);
        const queue: SubmissionRecord[] = raw ? JSON.parse(raw) : [];
        queue.push(record);
        localStorage.setItem(OUTBOX_KEY, JSON.stringify(queue));
      } catch {
        // ignore
      }
    }
  }

  async listByQuestion(questionId: string): Promise<SubmissionRecord[]> {
    return this.local.listByQuestion(questionId);
  }
}

export function getSubmissionStore(): SubmissionStore {
  const mode = process.env.NEXT_PUBLIC_SUBMISSIONS_STORE;
  const apiUrl = process.env.NEXT_PUBLIC_SUBMISSIONS_API_URL || "";
  if (mode === "remote") {
    return new RemoteSubmissionStore(apiUrl);
  }
  return new LocalSubmissionStore();
}
