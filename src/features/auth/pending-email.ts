// Keeps the address awaiting confirmation (and the resend cooldown) in sessionStorage so it
// stays out of the URL (history, server logs, referrers) and survives a page refresh.
// The cooldown here is only a UX guard: the backend must rate-limit resends itself.

const EMAIL_KEY = "opencom:pending-email";
const RESEND_AT_KEY = "opencom:resend-available-at";

export const RESEND_COOLDOWN_S = 60;

const listeners = new Set<() => void>();

function read(key: string): string | null {
  try {
    return sessionStorage.getItem(key);
  } catch {
    return null;
  }
}

function write(key: string, value: string) {
  try {
    sessionStorage.setItem(key, value);
  } catch {
    // storage unavailable (private mode etc.): the page still works for this visit
  }
}

function notify() {
  listeners.forEach((listener) => listener());
}

export function getPendingEmail(): string {
  return read(EMAIL_KEY) ?? "";
}

export function setPendingEmail(email: string) {
  write(EMAIL_KEY, email);
  notify();
}

export function clearPendingEmail() {
  try {
    sessionStorage.removeItem(EMAIL_KEY);
    sessionStorage.removeItem(RESEND_AT_KEY);
  } catch {
    // storage unavailable (private mode etc.)
  }
  notify();
}

/** Seconds until the confirmation mail can be re-sent (0 = now). */
export function getResendRemainingSeconds(): number {
  const availableAt = Number(read(RESEND_AT_KEY));
  if (!Number.isFinite(availableAt)) return 0;
  return Math.max(0, Math.ceil((availableAt - Date.now()) / 1000));
}

export function startResendCooldown(seconds: number = RESEND_COOLDOWN_S) {
  write(RESEND_AT_KEY, String(Date.now() + seconds * 1000));
  notify();
}

/** Store subscription for useSyncExternalStore; ticks once a second so the countdown updates. */
export function subscribePendingEmail(listener: () => void) {
  listeners.add(listener);
  const id = setInterval(listener, 1000);
  return () => {
    listeners.delete(listener);
    clearInterval(id);
  };
}
