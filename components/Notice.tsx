"use client";

import { useT } from "@/lib/i18n";

// Состояния «загрузка» и «ошибка» для всех экранов.
export function Loading() {
  const { t } = useT();
  return <p className="py-16 text-center text-lg text-slate-500">{t("loading")}</p>;
}

export function ErrorNotice({ error, onRetry }: { error: string; onRetry?: () => void }) {
  const { t } = useT();
  return (
    <div className="my-8 rounded-xl border border-red-300 bg-red-50 p-5 text-red-900">
      <p className="text-lg font-bold">{error === "config" ? t("err.config") : t("err.load")}</p>
      {error !== "config" && <p className="mt-1 break-words text-sm opacity-80">{error}</p>}
      {onRetry && error !== "config" && (
        <button onClick={onRetry} className="mt-3 rounded-lg bg-red-700 px-4 py-2 font-bold text-white">
          {t("retry")}
        </button>
      )}
    </div>
  );
}
