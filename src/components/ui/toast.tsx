import { CircleAlert, CircleCheck, Info, X } from "lucide-react";
import {
  createContext,
  useCallback,
  useContext,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { cx } from "../../lib/format";

interface ToastInput {
  message: string;
  tone?: "success" | "info" | "error";
  action?: { label: string; onClick: () => void };
}
interface ToastItem extends ToastInput {
  id: number;
}

const ToastContext = createContext<(t: ToastInput) => void>(() => {});

export const useToast = () => useContext(ToastContext);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const nextId = useRef(1);

  const dismiss = useCallback(
    (id: number) => setToasts((t) => t.filter((x) => x.id !== id)),
    [],
  );

  const push = useCallback(
    (t: ToastInput) => {
      const id = nextId.current++;
      setToasts((list) => [...list.slice(-2), { ...t, id }]);
      window.setTimeout(() => dismiss(id), t.action ? 8000 : 5000);
    },
    [dismiss],
  );

  return (
    <ToastContext.Provider value={push}>
      {children}
      <div
        role="status"
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 bottom-[calc(4.75rem+env(safe-area-inset-bottom))] z-40 flex flex-col items-center gap-2 px-4 lg:bottom-6 lg:left-auto lg:right-6 lg:items-end"
      >
        {toasts.map((t) => {
          const Icon =
            t.tone === "error"
              ? CircleAlert
              : t.tone === "info"
                ? Info
                : CircleCheck;
          return (
            <div
              key={t.id}
              className="pointer-events-auto flex w-full max-w-md animate-rise-in items-center gap-3 rounded-xl border border-line bg-surface py-2 pl-4 pr-2 text-sm text-ink shadow-pop"
            >
              <Icon
                className={cx(
                  "size-5 shrink-0",
                  t.tone === "error"
                    ? "text-danger"
                    : t.tone === "info"
                      ? "text-info"
                      : "text-success",
                )}
                aria-hidden
              />
              <p className="min-w-0 flex-1 py-1.5">{t.message}</p>
              {t.action && (
                <button
                  type="button"
                  className="min-h-11 rounded-lg px-3 font-medium text-accent hover:bg-sunken"
                  onClick={() => {
                    t.action!.onClick();
                    dismiss(t.id);
                  }}
                >
                  {t.action.label}
                </button>
              )}
              <button
                type="button"
                className="inline-flex size-11 items-center justify-center rounded-lg text-ink-3 hover:bg-sunken hover:text-ink"
                aria-label="Dismiss notification"
                onClick={() => dismiss(t.id)}
              >
                <X className="size-4" aria-hidden />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}
