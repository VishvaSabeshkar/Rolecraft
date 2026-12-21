// A tiny toast store for the browser. Call toast("Link copied.") from any client component;
// <Toaster /> (in the private layout) listens and shows it. No context or provider needed.
// Toasts are for short confirmations only. Errors stay next to the thing that failed.

export type ToastTone = "success" | "info";
export type ToastItem = { id: number; message: string; tone: ToastTone; closing: boolean };

const MAX_VISIBLE = 3;
export const EXIT_MS = 200;

let items: ToastItem[] = [];
let nextId = 1;
const listeners = new Set<() => void>();

function emit() {
  for (const listener of listeners) listener();
}

export function toast(message: string, { tone = "success" }: { tone?: ToastTone } = {}): number {
  const id = nextId++;
  // Oldest drop off once more than three are on screen.
  items = [...items, { id, message, tone, closing: false }].slice(-MAX_VISIBLE);
  emit();
  return id;
}

// Marks the toast as closing (it fades out), then removes it.
export function dismissToast(id: number) {
  items = items.map((item) => (item.id === id ? { ...item, closing: true } : item));
  emit();
  setTimeout(() => {
    items = items.filter((item) => item.id !== id);
    emit();
  }, EXIT_MS);
}

// For useSyncExternalStore in <Toaster />.
export function subscribeToasts(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getToasts() {
  return items;
}

const NONE: ToastItem[] = [];
export function getServerToasts() {
  return NONE;
}
