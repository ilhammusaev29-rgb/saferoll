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
  const evacuated = stats.present;

  return (
    <div className="space-y-4">
      <section className="rounded-2xl bg-slate-900 p-6 text-white sm:p-8">
        <p className="text-lg font-bold text-slate-300">{t(event.type === "drill" ? "report.title.drill" : "report.title.alarm")}</p>
        <p className="mt-1 text-sm font-semibold text-slate-400">{t("report.total")}</p>
        <p className="text-7xl font-extrabold tabular-nums leading-tight sm:text-8xl">{formatDuration(total)}</p>
        <p className="mt-2 text-lg font-semibold">{t("report.summary", { n: evacuated, total: stats.total })}</p>
        {stats.missing + stats.unmarked > 0 && (
          <p className="mt-1 inline-block rounded-lg bg-red-600 px-3 py-1 font-bold">
            {t("report.stillMissing", { n: stats.missing + stats.unmarked })}
          </p>
        )}
      </section>

      <div className="grid gap-4 lg:grid-cols-[1fr_20rem]">
        <section className="rounded-2xl border border-slate-300 bg-white p-5">
          <h2 className="mb-4 text-xl font-extrabold">{t("report.byClass")}</h2>
          <ul className="space-y-3">
            {rows.map((r) => (
              <li key={r.cls.id} className="grid grid-cols-[3.5rem_1fr_5rem] items-center gap-3">
                <span className="text-xl font-extrabold">{r.cls.name}</span>
                <div className="h-8 overflow-hidden rounded-lg bg-slate-100">
                  {r.took !== null && (
                    <div
                      className={`h-full rounded-lg ${slowIds.has(r.cls.id) ? "bg-amber-500" : "bg-green-700"}`}
                      style={{ width: `${Math.max(4, (r.took / maxTook) * 100)}%` }}
                    />
                  )}
                </div>
                {r.took !== null ? (
                  <span className="text-right text-xl font-extrabold tabular-nums">{formatDuration(r.took)}</span>
                ) : (
                  <span className="text-right text-xs font-bold leading-tight text-red-700">{t("report.notReported")}</span>
                )}
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-2xl border border-slate-300 bg-white p-5">
          <h2 className="mb-4 text-xl font-extrabold">{t("report.slowest")}</h2>
          <ol className="space-y-3">
            {slowest.map((r, i) => (
              <li key={r.cls.id} className="flex items-center gap-3">
                <span className="flex size-9 items-center justify-center rounded-full bg-amber-400 text-lg font-extrabold">{i + 1}</span>
                <span className="flex-1 text-2xl font-extrabold">{r.cls.name}</span>
                <span className="text-2xl font-extrabold tabular-nums">{formatDuration(r.took)}</span>
              </li>
            ))}
          </ol>
        </section>
      </div>

      <section className="rounded-2xl border border-slate-300 bg-white p-5">
        <StartButtons onStarted={onChanged} />
        <div className="mt-4 flex justify-end">
          <ResetDemo onDone={onChanged} />
        </div>
      </section>
    </div>
  );
}
