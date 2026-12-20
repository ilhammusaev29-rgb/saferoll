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
          className="h-16 rounded-xl bg-alarm px-5 text-xl font-medium text-white transition-[background-color,transform] hover:bg-alarm-deep active:scale-[0.98] disabled:opacity-50"
        >
          {t("start.alarm")}
        </button>
        <button
          disabled={busy || disabled}
          onClick={() => start("drill")}
          className="flex h-16 items-center justify-center gap-2.5 rounded-xl border border-line-2 bg-raised px-5 text-xl font-medium text-ink transition-[background-color,transform] hover:bg-raised-2 active:scale-[0.98] disabled:opacity-50"
        >
          <span className="size-2.5 rounded-full bg-warn" />
          {t("start.drill")}
        </button>
      </div>
      {fail && (
        <p role="alert" className="mt-3 rounded-xl bg-alarm-bg p-3 text-sm font-medium text-alarm-fg">
          {fail === "config" ? t("err.config") : `${t("err.load")}: ${fail}`}
        </p>
      )}
    </div>
  );
}
