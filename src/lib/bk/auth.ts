import { create } from "zustand";
import { get as idbGet, set as idbSet, del as idbDel } from "idb-keyval";

export type Plan = "free" | "operator" | "guardian" | "sentinel" | "commander" | "enterprise";

export interface User {
  id: string;
  email: string;
  name: string;
  createdAt: string;
  plan: Plan;
  billing: "monthly" | "yearly" | "none";
}

export interface Session {
  userId: string;
  expiresAt: number;
}

interface StoredAccount {
  user: User;
  salt: string;
  hash: string;
}

const SESSION_KEY = "bk_session_v1";
const ACC_KEY = (email: string) => `bk_acc_${email.toLowerCase()}`;

async function sha256Hex(input: string): Promise<string> {
  const enc = new TextEncoder().encode(input);
  const buf = await crypto.subtle.digest("SHA-256", enc);
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function randomSalt(): string {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

async function readSession(): Promise<Session | null> {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const s = JSON.parse(raw) as Session;
    if (Date.now() > s.expiresAt) {
      localStorage.removeItem(SESSION_KEY);
      return null;
    }
    return s;
  } catch {
    return null;
  }
}

function writeSession(s: Session) {
  localStorage.setItem(SESSION_KEY, JSON.stringify(s));
}

interface AuthState {
  user: User | null;
  loading: boolean;
  init: () => Promise<void>;
  signUp: (email: string, password: string, name: string) => Promise<User>;
  signIn: (email: string, password: string) => Promise<User>;
  signOut: () => Promise<void>;
  updateUser: (patch: Partial<User>) => Promise<void>;
}

export const useAuth = create<AuthState>((set, get) => ({
  user: null,
  loading: true,
  async init() {
    if (typeof window === "undefined") {
      set({ loading: false });
      return;
    }
    const s = await readSession();
    if (!s) {
      set({ loading: false });
      return;
    }
    const acc = await idbGet<StoredAccount>(`bk_acc_id_${s.userId}`);
    set({ user: acc?.user ?? null, loading: false });
  },
  async signUp(email, password, name) {
    const existing = await idbGet<StoredAccount>(ACC_KEY(email));
    if (existing) throw new Error("An account already exists with that email.");
    const salt = randomSalt();
    const hash = await sha256Hex(salt + ":" + password);
    const user: User = {
      id: crypto.randomUUID(),
      email,
      name,
      createdAt: new Date().toISOString(),
      plan: "free",
      billing: "none",
    };
    const acc: StoredAccount = { user, salt, hash };
    await idbSet(ACC_KEY(email), acc);
    await idbSet(`bk_acc_id_${user.id}`, acc);
    writeSession({
      userId: user.id,
      expiresAt: Date.now() + 7 * 24 * 3600 * 1000,
    });
    set({ user });
    return user;
  },
  async signIn(email, password) {
    const acc = await idbGet<StoredAccount>(ACC_KEY(email));
    if (!acc) throw new Error("No account with that email.");
    const hash = await sha256Hex(acc.salt + ":" + password);
    if (hash !== acc.hash) throw new Error("Incorrect password.");
    writeSession({
      userId: acc.user.id,
      expiresAt: Date.now() + 7 * 24 * 3600 * 1000,
    });
    set({ user: acc.user });
    return acc.user;
  },
  async signOut() {
    localStorage.removeItem(SESSION_KEY);
    set({ user: null });
  },
  async updateUser(patch) {
    const cur = get().user;
    if (!cur) return;
    const next: User = { ...cur, ...patch };
    const acc = await idbGet<StoredAccount>(ACC_KEY(cur.email));
    if (acc) {
      const updated: StoredAccount = { ...acc, user: next };
      await idbSet(ACC_KEY(cur.email), updated);
      await idbSet(`bk_acc_id_${next.id}`, updated);
    }
    set({ user: next });
  },
}));

export function requireAuth() {
  // Returns null if not signed in. Consumers should redirect.
  return useAuth.getState().user;
}

export async function resetPasswordMock(email: string): Promise<void> {
  // Mock: just check account exists; real reset requires backend.
  const acc = await idbGet<StoredAccount>(ACC_KEY(email));
  if (!acc) throw new Error("No account with that email.");
  // Simulate email send delay
  await new Promise((r) => setTimeout(r, 800));
}
