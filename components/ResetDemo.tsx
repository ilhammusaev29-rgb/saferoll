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
        className="h-11 shrink-0 rounded-xl border border-line bg-card px-4 text-sm font-medium text-ink-2 transition-colors hover:bg-raised hover:text-ink"
      >
        {t("demo.reset")}
      </button>
    );
  }
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-sm text-ink">{t("demo.reset.confirm")}</span>
      <button onClick={reset} disabled={busy} className="h-11 rounded-xl bg-alarm-deep px-4 text-sm font-medium text-white disabled:opacity-60">
        {t("demo.reset.yes")}
      </button>
      <button onClick={() => setConfirm(false)} className="h-11 rounded-xl border border-line bg-card px-4 text-sm font-medium text-ink">
        {t("demo.reset.no")}
      </button>
    </div>
  );
}
