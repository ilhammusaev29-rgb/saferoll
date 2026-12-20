"use client";

import { useT } from "@/lib/i18n";
import type { ClassStat } from "@/lib/stats";
import { formatDuration, ms } from "@/lib/time";
import { CheckIcon } from "./icons";

// Плитка класса: нейтральная — ждём, зелёная — отчитался, красная — есть ненайденные.
export function ClassTile({ c, startedAt }: { c: ClassStat; startedAt: string }) {
  const { t } = useT();
  const tone = {
    waiting: { box: "surface", label: "text-ink-2" },
    reported: { box: "border border-safe-line bg-safe-bg", label: "text-safe" },
    missing: { box: "border border-alarm-line bg-alarm-bg", label: "text-alarm-fg" },
  }[c.status];
  const label = ({ waiting: "dash.class.waiting", reported: "dash.class.reported", missing: "dash.class.missing" } as const)[c.status];
  const marked = c.total - c.unmarked;
  return (
    <div className={`flex min-h-36 flex-col justify-between rounded-2xl p-4 transition-colors duration-300 ${tone.box}`}>
      <div className="flex items-start justify-between gap-2">
        <span className="text-4xl font-medium leading-none">{c.cls.name}</span>
        {c.status === "reported" ? (
          <span className="flex size-7 items-center justify-center rounded-lg bg-safe text-page">
            <CheckIcon size={16} />
          </span>
        ) : (
          <span className="mt-1 text-base tabular-nums text-ink-3">
            {marked}/{c.total}
          </span>
        )}
      </div>
      <div className="space-y-1">
        <p className={`flex items-center gap-2 text-base font-medium leading-5 ${tone.label}`}>
          {t(label)}
        </p>
        {c.reportedAt && (
          <p className="text-sm tabular-nums text-ink-2">{t("dash.reportedAfter", { dur: formatDuration(ms(c.reportedAt) - ms(startedAt)) })}</p>
        )}
        {c.status === "missing" && (
          <p className="text-sm text-ink-2">
            {t("dash.missing")}: {c.missing}
          </p>
        )}
      </div>
    </div>
  );
}
