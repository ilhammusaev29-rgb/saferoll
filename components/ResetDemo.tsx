"use client";

import { useState } from "react";
import { resetDemo } from "@/lib/actions";
import { useT } from "@/lib/i18n";

// «Сбросить демо» с подтверждением в два нажатия
export function ResetDemo({ onDone }: { onDone: () => void | Promise<void> }) {
  const { t } = useT();
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);

  const reset = async () => {
    setBusy(true);
    try {
      await resetDemo();
      await onDone();
      setConfirm(false);
    } finally {
      setBusy(false);
    }
  };

  if (!confirm) {
    return (
      <button
        onClick={() => setConfirm(true)}
        className="min-h-11 shrink-0 rounded-lg border border-slate-400 bg-white px-4 font-bold text-slate-800 hover:bg-slate-100"
      >
        {t("demo.reset")}
      </button>
    );
  }
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="font-semibold text-slate-800">{t("demo.reset.confirm")}</span>
      <button onClick={reset} disabled={busy} className="min-h-11 rounded-lg bg-red-700 px-4 font-bold text-white disabled:opacity-60">
        {t("demo.reset.yes")}
      </button>
      <button onClick={() => setConfirm(false)} className="min-h-11 rounded-lg border border-slate-400 px-4 font-bold text-slate-800">
        {t("demo.reset.no")}
      </button>
    </div>
  );
}
