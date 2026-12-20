"use client";

import { useState } from "react";
import { ClassTile } from "@/components/ClassTile";
import { ElapsedTimer } from "@/components/ElapsedTimer";
import { EventReport } from "@/components/EventReport";
import { ErrorNotice, Loading } from "@/components/Notice";
import { ResetDemo } from "@/components/ResetDemo";
import { StartButtons } from "@/components/StartButtons";
import { endEvent } from "@/lib/actions";
import { useT } from "@/lib/i18n";
import { computeStats, type Stats } from "@/lib/stats";
import { useSchoolState } from "@/lib/state";
import type { EventRow } from "@/lib/types";

export default function DashboardPage() {
  const { t } = useT();
  const { state, error, live, refresh, serverNow } = useSchoolState();

  if (error && !state) return <Page><ErrorNotice error={error} onRetry={refresh} /></Page>;
  if (!state) return <Page><Loading /></Page>;

  const ev = state.event;

  return (
    <Page>
      <div className="mb-4 flex h-10 items-center justify-between gap-3">
        <h1 className="text-3xl font-medium">{t("dash.title")}</h1>
        <span className="flex items-center gap-2 text-sm text-ink-2">
          <span className={`size-2 rounded-full ${live ? "bg-safe" : "bg-warn"}`} />
          {live ? t("dash.live") : t("dash.polling")}
        </span>
      </div>

      {!ev ? (
        <Idle onStarted={refresh} />
      ) : ev.ended_at ? (
        <EventReport event={ev} stats={computeStats(state)} serverNow={serverNow} onChanged={refresh} />
      ) : (
        <Live event={ev} stats={computeStats(state)} serverNow={serverNow} refresh={refresh} />
      )}
    </Page>
  );
}

function Page({ children }: { children: React.ReactNode }) {
  return <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6">{children}</main>;
}

function Idle({ onStarted }: { onStarted: () => void | Promise<void> }) {
  const { t } = useT();
  return (
    <section className="rounded-2xl border border-line bg-card p-6 sm:p-8">
      <p className="text-3xl font-medium">{t("dash.idle.title")}</p>
      <p className="mb-6 mt-2 max-w-xl text-lg text-ink-2">{t("dash.idle.text")}</p>
      <StartButtons onStarted={onStarted} />
      <div className="mt-8 flex justify-end">
        <ResetDemo onDone={onStarted} />
      </div>
    </section>
  );
}

// Цвет у цифры только там, где он что-то значит
function BigNumber({ label, value, tone }: { label: string; value: number; tone: "ink" | "safe" | "alarm" }) {
  const color = { ink: "text-ink", safe: "text-safe", alarm: "text-alarm" }[tone];
  return (
    <div className="rounded-2xl border border-line bg-card p-4 sm:p-5">
      <p className="text-sm text-ink-2 sm:text-base">{label}</p>
      <p className={`mt-1 text-5xl font-medium tabular-nums leading-none sm:text-6xl ${color}`}>{value}</p>
    </div>
  );
}

function Live({ event, stats, serverNow, refresh }: { event: EventRow; stats: Stats; serverNow: () => number; refresh: () => Promise<void> }) {
  const { t } = useT();
  const [confirmEnd, setConfirmEnd] = useState(false);
  const [busy, setBusy] = useState(false);
  const alarm = event.type === "alarm";

  const end = async () => {
    setBusy(true);
    try {
      await endEvent();
      await refresh();
    } finally {
      setBusy(false);
      setConfirmEnd(false);
    }
  };

  const pct = (n: number) => (stats.total ? (n / stats.total) * 100 : 0);

  return (
    <div className="space-y-4">
      <section
        className={`flex flex-wrap items-center justify-between gap-4 rounded-2xl px-5 py-4 sm:px-6 ${
          alarm ? "bg-alarm-deep text-white" : "border border-line bg-card text-ink"
        }`}
      >
        <div>
          <p className="flex items-center gap-2 text-xl font-semibold">
            {!alarm && <span className="size-2.5 rounded-full bg-warn" />}
            {t(alarm ? "event.alarm" : "event.drill")}
          </p>
          <p className={`text-sm ${alarm ? "text-white/80" : "text-ink-2"}`}>{t("dash.elapsed")}</p>
        </div>
        <ElapsedTimer startedAt={event.started_at} endedAt={null} serverNow={serverNow} className="text-6xl font-medium sm:text-7xl" />
        <div>
          {confirmEnd ? (
            <div className="flex items-center gap-2">
              <span className="text-sm">{t("dash.end.confirm")}</span>
              <button
                onClick={end}
                disabled={busy}
                className={`h-12 rounded-xl px-5 font-medium disabled:opacity-60 ${alarm ? "bg-white text-alarm-deep" : "bg-ink text-white"}`}
              >
                {t(alarm ? "dash.end.alarm" : "dash.end.drill")}
              </button>
              <button
                onClick={() => setConfirmEnd(false)}
                className={`h-12 rounded-xl border px-4 font-medium ${alarm ? "border-white/40" : "border-line"}`}
              >
                {t("demo.reset.no")}
              </button>
            </div>
          ) : (
            <button
              onClick={() => setConfirmEnd(true)}
              className={`h-12 rounded-xl border px-5 font-medium transition-colors ${
                alarm ? "border-white/40 hover:bg-white/10" : "border-ink/20 hover:bg-raised"
              }`}
            >
              {t(alarm ? "dash.end.alarm" : "dash.end.drill")}
            </button>
          )}
        </div>
      </section>

      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <BigNumber label={t("dash.total")} value={stats.total} tone="ink" />
        <BigNumber label={t("dash.evacuated")} value={stats.present} tone="safe" />
        <BigNumber label={t("dash.absent")} value={stats.absent} tone="ink" />
        <BigNumber label={t("dash.missing")} value={stats.missing} tone={stats.missing > 0 ? "alarm" : "ink"} />
      </section>

      <section>
        <div className="flex h-3 overflow-hidden rounded-full bg-raised" role="img" aria-label={t("dash.pending", { n: stats.unmarked })}>
          <div className="bg-safe" style={{ width: `${pct(stats.present)}%` }} />
          <div className="bg-ink-3" style={{ width: `${pct(stats.absent)}%` }} />
          <div className="bg-alarm" style={{ width: `${pct(stats.missing)}%` }} />
        </div>
        <p className="mt-2 text-sm text-ink-2">{t("dash.pending", { n: stats.unmarked })}</p>
      </section>

      <div className="grid gap-4 lg:grid-cols-[1fr_24rem]">
        <section>
          <h2 className="mb-3 text-xl font-medium">{t("dash.classes")}</h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {stats.classes.map((c) => (
              <ClassTile key={c.cls.id} c={c} startedAt={event.started_at} />
            ))}
          </div>
        </section>

        <MissingBlock stats={stats} />
      </div>

      <div className="flex justify-end border-t border-line pt-4">
        <ResetDemo onDone={refresh} />
      </div>
    </div>
  );
}

function MissingBlock({ stats }: { stats: Stats }) {
  const { t } = useT();
  const list = stats.missingList;
  if (list.length === 0) {
    return (
      <section className="self-start rounded-2xl border border-line bg-card p-5">
        <h2 className="text-xl font-medium">{t("dash.missingBlock")}</h2>
        <p className="mt-2 text-safe">{t("dash.missing.none")}</p>
      </section>
    );
  }
  return (
    <section className="self-start rounded-2xl border border-alarm bg-alarm-bg p-5">
      <h2 className="flex items-center justify-between text-xl font-medium text-alarm-deep">
        {t("dash.missingBlock")}
        <span className="rounded-lg bg-alarm px-3 py-0.5 text-base font-semibold tabular-nums text-white">{list.length}</span>
      </h2>
      <ul className="mt-3 divide-y divide-alarm/20">
        {list.map((m) => (
          <li key={m.studentId} className="py-3">
            <p className="text-lg font-semibold leading-6">{m.name}</p>
            <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-ink-2">
              <span className="rounded bg-alarm px-2 py-0.5 font-medium text-white">{m.className}</span>
              <span>
                {t("dash.col.room")}: {m.room ?? t("dash.room.unknown")}
              </span>
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
