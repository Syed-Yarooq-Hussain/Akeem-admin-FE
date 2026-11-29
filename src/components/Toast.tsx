import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { CheckCircle2, XCircle, X } from "lucide-react";

type ToastMessage = { id: number; text: string; kind: "success" | "error" };
const ToastContext = createContext<
  (text: string, kind?: ToastMessage["kind"]) => void
>(() => undefined);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const notify = useCallback(
    (text: string, kind: ToastMessage["kind"] = "success") => {
      const id = Date.now() + Math.random();
      setToasts((current) => [...current, { id, text, kind }]);
      window.setTimeout(
        () => setToasts((current) => current.filter((item) => item.id !== id)),
        4500,
      );
    },
    [],
  );
  const value = useMemo(() => notify, [notify]);
  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        aria-live="polite"
        className="fixed right-4 top-4 z-[80] grid w-[min(24rem,calc(100vw-2rem))] gap-2"
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className="flex items-start gap-3 rounded-xl border border-line bg-white p-4 shadow-lg dark:border-slate-700 dark:bg-slate-900"
          >
            {toast.kind === "success" ? (
              <CheckCircle2 className="text-emerald-600" size={18} />
            ) : (
              <XCircle className="text-rose-600" size={18} />
            )}
            <p className="flex-1 text-sm text-ink dark:text-slate-100">
              {toast.text}
            </p>
            <button
              aria-label="Dismiss notification"
              onClick={() =>
                setToasts((items) =>
                  items.filter((item) => item.id !== toast.id),
                )
              }
            >
              <X size={16} className="text-slate-400" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}
