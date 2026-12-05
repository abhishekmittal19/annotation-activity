"use client";

import { useEffect } from "react";
import { AlertTriangle, CheckCircle2, X } from "lucide-react";

export function Toast({ message, type = "error", onClose }) {
  useEffect(() => {
    if (!message) return;

    const timer = setTimeout(onClose, 3500);
    return () => clearTimeout(timer);
  }, [message, onClose]);

  if (!message) return null;

  const isError = type === "error";

  return (
    <div className="fixed right-5 top-5 z-[9999] max-w-sm">
      <div
        role="status"
        className={`flex items-center gap-3 rounded-xl border px-4 py-3 shadow-2xl backdrop-blur-xl ${
          isError
            ? "border-rose-500/30 bg-[#12111d]/95 text-rose-200"
            : "border-emerald-500/30 bg-[#12111d]/95 text-emerald-200"
        }`}
      >
        <div
          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
            isError ? "bg-rose-500/15 text-rose-400" : "bg-emerald-500/15 text-emerald-400"
          }`}
        >
          {isError ? (
            <AlertTriangle className="h-4 w-4" />
          ) : (
            <CheckCircle2 className="h-4 w-4" />
          )}
        </div>

        <p className="text-xs font-medium text-zinc-100 leading-relaxed">
          {message}
        </p>

        <button
          type="button"
          onClick={onClose}
          aria-label="Dismiss notification"
          className="ml-1 rounded-lg p-1 text-zinc-400 transition-colors hover:bg-white/[0.06] hover:text-white"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
