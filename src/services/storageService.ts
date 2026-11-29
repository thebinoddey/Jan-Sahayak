import type {
  AssistantSessionState,
  AuthIdentifierType,
  PrototypeAuthUser,
} from '../types/assistant';

const STORAGE_KEY = 'jan-sahayak-session-v1';
const AUTH_USER_KEY = 'jan-sahayak-auth-user-v1';
const AUTH_ACCOUNTS_KEY = 'jan-sahayak-auth-accounts-v1';

interface StoredLocalAccount {
  user: PrototypeAuthUser;
  verifier: string;
}

function normalizeIdentifier(type: AuthIdentifierType, raw: string): string {
  const trimmed = raw.trim();
  if (type === 'email') {
    return trimmed.toLowerCase();
  }
  const digits = trimmed.replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) {
    return digits.slice(2);
  }
  return digits;
}

/**
 * Lightweight local fingerprint for prototype-only browser persistence.
 * No external auth server or real secrets are used.
 */
function localPrototypeFingerprint(identifier: string, password: string): string {
  const input = `${identifier}::${password}`;
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(16);
}

function readLocalAccounts(): StoredLocalAccount[] {
  if (typeof window === 'undefined' || !window.localStorage) return [];
  try {
    const raw = window.localStorage.getItem(AUTH_ACCOUNTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as StoredLocalAccount[]) : [];
  } catch {
    return [];
  }
}

function writeLocalAccounts(accounts: StoredLocalAccount[]): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.setItem(AUTH_ACCOUNTS_KEY, JSON.stringify(accounts));
  } catch {
    // Ignore storage quota / private mode failures
  }
}

export function saveSessionState(state: AssistantSessionState): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota / private mode failures
  }
}

export function loadSessionState(): AssistantSessionState | null {
  if (typeof window === 'undefined' || !window.localStorage) return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AssistantSessionState;
    if (!parsed || !Array.isArray(parsed.messages) || parsed.messages.length === 0) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function clearSessionState(): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function loadAuthUser(): PrototypeAuthUser | null {
  if (typeof window === 'undefined' || !window.localStorage) return null;
  try {
    const raw = window.localStorage.getItem(AUTH_USER_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PrototypeAuthUser;
    if (!parsed || !parsed.id || !parsed.identifier) return null;
    return parsed;
  } catch {
    return null;
  }
}

function saveAuthUser(user: PrototypeAuthUser): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.setItem(AUTH_USER_KEY, JSON.stringify(user));
  } catch {
    // Ignore storage errors
  }
}

export function signOutAuthUser(): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.removeItem(AUTH_USER_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function registerLocalAccount(params: {
  fullName?: string;
  identifierType: AuthIdentifierType;
  identifier: string;
  password: string;
}): { ok: true; user: PrototypeAuthUser } | { ok: false; error: string } {
  const normalizedId = normalizeIdentifier(params.identifierType, params.identifier);
  const accounts = readLocalAccounts();

  const exists = accounts.some(
    (acc) =>
      acc.user.identifierType === params.identifierType &&
      acc.user.identifier === normalizedId
  );

  if (exists) {
    return {
      ok: false,
      error:
        params.identifierType === 'email'
          ? 'An account with this email already exists. Please log in instead.'
          : 'An account with this phone number already exists. Please log in instead.',
    };
  }

  const user: PrototypeAuthUser = {
    id: `user-${Date.now()}`,
    fullName: params.fullName?.trim() || undefined,
    identifierType: params.identifierType,
    identifier: normalizedId,
    createdAt: Date.now(),
  };

  const verifier = localPrototypeFingerprint(normalizedId, params.password);
  writeLocalAccounts([...accounts, { user, verifier }]);
  saveAuthUser(user);
  return { ok: true, user };
}

export function loginLocalAccount(params: {
  identifierType: AuthIdentifierType;
  identifier: string;
  password: string;
}): { ok: true; user: PrototypeAuthUser } | { ok: false; error: string } {
  const normalizedId = normalizeIdentifier(params.identifierType, params.identifier);
  const accounts = readLocalAccounts();
  const match = accounts.find(
    (acc) =>
      acc.user.identifierType === params.identifierType &&
      acc.user.identifier === normalizedId
  );

  if (!match) {
    return {
      ok: false,
      error: 'No matching account found on this device. Please sign up first.',
    };
  }

  const expected = localPrototypeFingerprint(normalizedId, params.password);
  if (match.verifier !== expected) {
    return {
      ok: false,
      error: 'Incorrect password. Please try again.',
    };
  }

  saveAuthUser(match.user);
  return { ok: true, user: match.user };
}
