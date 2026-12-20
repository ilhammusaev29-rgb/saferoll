"use client";

import { useState } from "react";
import { startEvent } from "@/lib/actions";
import { useT } from "@/lib/i18n";

// Кнопки «Начать тревогу» / «Начать учения»
export function StartButtons({ onStarted, disabled }: { onStarted: () => void | Promise<void>; disabled?: boolean }) {
  const { t } = useT();
  const [busy, setBusy] = useState(false);
  const [fail, setFail] = useState<string | null>(null);

  const start = async (type: "alarm" | "drill") => {
    setBusy(true);
    setFail(null);
    try {
      await startEvent(type);
      await onStarted();
    } catch (e) {
      setFail(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <div className="grid gap-3 sm:grid-cols-2">
        <button
          disabled={busy || disabled}
          onClick={() => start("alarm")}
          className="min-h-20 rounded-xl bg-red-700 px-5 text-2xl font-extrabold text-white transition-colors hover:bg-red-800 active:bg-red-900 disabled:opacity-50"
        >
          {t("start.alarm")}
        </button>
        <button
          disabled={busy || disabled}
          onClick={() => start("drill")}
          className="min-h-20 rounded-xl bg-amber-400 px-5 text-2xl font-extrabold text-slate-900 transition-colors hover:bg-amber-300 active:bg-amber-500 disabled:opacity-50"
        >
          {t("start.drill")}
        </button>
      </div>
      {fail && (
        <p role="alert" className="mt-3 rounded-lg bg-red-50 p-3 text-sm font-semibold text-red-800">
          {fail === "config" ? t("err.config") : `${t("err.load")}: ${fail}`}
        </p>
      )}
    </div>
  );
}
