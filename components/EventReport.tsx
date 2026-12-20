"use client";

import { ResetDemo } from "@/components/ResetDemo";
import { StartButtons } from "@/components/StartButtons";
import { useT } from "@/lib/i18n";
import { totalEvacuationMs, type Stats } from "@/lib/stats";
import { formatDuration, ms } from "@/lib/time";
import type { EventRow } from "@/lib/types";

// Отчёт после завершения: общее время, время по классам, самые медленные классы.
export function EventReport({
  event,
  stats,
  serverNow,
  onChanged,
}: {
  event: EventRow;
  stats: Stats;
  serverNow: () => number;
  onChanged: () => void | Promise<void>;
}) {
  const { t } = useT();
  const start = ms(event.started_at);
  const rows = stats.classes.map((c) => ({ ...c, took: c.reportedAt ? ms(c.reportedAt) - start : null }));
  const reported = rows.filter((r): r is typeof r & { took: number } => r.took !== null);
  const slowest = [...reported].sort((a, b) => b.took - a.took).slice(0, 3);
  const slowIds = new Set(slowest.map((r) => r.cls.id));
  const maxTook = Math.max(1, ...reported.map((r) => r.took));
  const total = totalEvacuationMs(stats, event.started_at, event.ended_at, serverNow());
  const leftover = stats.missing + stats.unmarked;

  return (
    <div className="space-y-4">
      <section className="rounded-2xl bg-ink p-6 text-white sm:p-8">
        <p className="text-lg text-white/70">{t(event.type === "drill" ? "report.title.drill" : "report.title.alarm")}</p>
        <p className="mt-4 text-sm text-white/70">{t("report.total")}</p>
        <p className="text-7xl font-medium tabular-nums leading-tight sm:text-8xl">{formatDuration(total)}</p>
        <p className="mt-2 text-lg">{t("report.summary", { n: stats.present, total: stats.total })}</p>
        {leftover > 0 && (
          <p className="mt-3 inline-block rounded-lg bg-alarm px-3 py-1 font-medium">{t("report.stillMissing", { n: leftover })}</p>
        )}
      </section>

      <div className="grid gap-4 lg:grid-cols-[1fr_20rem]">
        <section className="rounded-2xl border border-line bg-card p-5">
          <h2 className="mb-4 text-xl font-medium">{t("report.byClass")}</h2>
          <ul className="space-y-3">
            {rows.map((r) => (
              <li key={r.cls.id} className="grid grid-cols-[3.5rem_1fr_4.5rem] items-center gap-3">
                <span className="text-lg font-medium">{r.cls.name}</span>
                <div className="h-6 overflow-hidden rounded-md bg-raised">
                  {r.took !== null && (
                    <div
                      className={`h-full rounded-md ${slowIds.has(r.cls.id) ? "bg-warn" : "bg-ink-3/40"}`}
                      style={{ width: `${Math.max(4, (r.took / maxTook) * 100)}%` }}
                    />
                  )}
                </div>
                {r.took !== null ? (
                  <span className="text-right text-lg tabular-nums">{formatDuration(r.took)}</span>
                ) : (
                  <span className="text-right text-xs leading-4 text-alarm-deep">{t("report.notReported")}</span>
                )}
              </li>
            ))}
          </ul>
        </section>

        <section className="self-start rounded-2xl border border-line bg-card p-5">
          <h2 className="mb-4 text-xl font-medium">{t("report.slowest")}</h2>
          <ol className="space-y-3">
            {slowest.map((r, i) => (
              <li key={r.cls.id} className="flex items-center gap-3">
                <span className="flex size-8 items-center justify-center rounded-full bg-warn text-base font-semibold">{i + 1}</span>
                <span className="flex-1 text-xl font-medium">{r.cls.name}</span>
                <span className="text-xl tabular-nums">{formatDuration(r.took)}</span>
              </li>
            ))}
          </ol>
        </section>
      </div>

      <section className="rounded-2xl border border-line bg-card p-5">
        <StartButtons onStarted={onChanged} />
        <div className="mt-6 flex justify-end">
          <ResetDemo onDone={onChanged} />
        </div>
      </section>
    </div>
  );
}
