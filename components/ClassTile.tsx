"use client";

import { useT } from "@/lib/i18n";
import type { ClassStat } from "@/lib/stats";
import { formatDuration, ms } from "@/lib/time";
import { CheckIcon } from "./icons";

// Плитка класса: серая — ждём, зелёная — отчитался, красная — есть ненайденные.
export function ClassTile({ c, startedAt }: { c: ClassStat; startedAt: string }) {
  const { t } = useT();
  const style = {
    waiting: "border border-line bg-card text-ink",
    reported: "border border-safe bg-safe text-white",
    missing: "border border-alarm bg-alarm text-white",
  }[c.status];
  const label = ({ waiting: "dash.class.waiting", reported: "dash.class.reported", missing: "dash.class.missing" } as const)[c.status];
  const marked = c.total - c.unmarked;
  return (
    <div className={`flex min-h-36 flex-col justify-between rounded-2xl p-4 transition-colors duration-300 ${style}`}>
      <div className="flex items-start justify-between gap-2">
        <span className="text-4xl font-medium leading-none">{c.cls.name}</span>
        {c.status === "reported" ? (
          <CheckIcon size={24} />
        ) : (
          <span className={`text-base tabular-nums ${c.status === "waiting" ? "text-ink-3" : "text-white/90"}`}>
            {marked}/{c.total}
          </span>
        )}
      </div>
      <div className="space-y-0.5">
        <p className="text-base font-semibold leading-5">{t(label)}</p>
        {c.reportedAt && (
          <p className="text-sm tabular-nums text-white/90">{t("dash.reportedAfter", { dur: formatDuration(ms(c.reportedAt) - ms(startedAt)) })}</p>
        )}
        {c.status === "missing" && (
          <p className="text-sm text-white/90">
            {t("dash.missing")}: {c.missing}
          </p>
        )}
      </div>
    </div>
  );
}
