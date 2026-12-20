"use client";

import { useT } from "@/lib/i18n";

// Состояния «загрузка» и «ошибка» для всех экранов.
export function Loading() {
  const { t } = useT();
  return <p className="py-16 text-center text-lg text-ink-3">{t("loading")}</p>;
}

export function ErrorNotice({ error, onRetry }: { error: string; onRetry?: () => void }) {
  const { t } = useT();
  return (
    <div className="my-8 rounded-2xl border border-alarm/30 bg-alarm-bg p-5 text-ink">
      <p className="text-lg font-semibold">{error === "config" ? t("err.config") : t("err.load")}</p>
      {error !== "config" && <p className="mt-1 break-words text-sm text-ink-2">{error}</p>}
      {onRetry && error !== "config" && (
        <button onClick={onRetry} className="mt-4 h-12 rounded-xl bg-ink px-5 font-medium text-white">
          {t("retry")}
        </button>
      )}
    </div>
  );
}
