"use client";

import { useState } from "react";
import { ElapsedTimer } from "@/components/ElapsedTimer";
import { EventReport } from "@/components/EventReport";
import { ErrorNotice, Loading } from "@/components/Notice";
import { ResetDemo } from "@/components/ResetDemo";
import { StartButtons } from "@/components/StartButtons";
import { endEvent } from "@/lib/actions";
import { useT } from "@/lib/i18n";
import { computeStats, type ClassStat, type Stats } from "@/lib/stats";
import { useSchoolState } from "@/lib/state";
import { formatDuration, ms } from "@/lib/time";
import type { EventRow } from "@/lib/types";

export default function DashboardPage() {
  const { t } = useT();
  const { state, error, live, refresh, serverNow } = useSchoolState();

  if (error && !state) return <Page><ErrorNotice error={error} onRetry={refresh} /></Page>;
  if (!state) return <Page><Loading /></Page>;

  const ev = state.event;

  return (
    <Page>
      <div className="mb-4 flex items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold sm:text-3xl">{t("dash.title")}</h1>
        <span className="flex items-center gap-2 text-sm font-semibold text-slate-600">
          <span className={`size-2.5 rounded-full ${live ? "bg-green-600" : "bg-amber-500"}`} />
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
  return <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-5">{children}</main>;
}

function Idle({ onStarted }: { onStarted: () => void | Promise<void> }) {
  const { t } = useT();
  return (
    <section className="rounded-2xl border border-slate-300 bg-white p-6 sm:p-10">
      <p className="text-3xl font-extrabold">{t("dash.idle.title")}</p>
      <p className="mb-6 mt-2 text-lg text-slate-600">{t("dash.idle.text")}</p>
      <StartButtons onStarted={onStarted} />
      <div className="mt-6 flex justify-end">
        <ResetDemo onDone={onStarted} />
      </div>
    </section>
  );
}

function BigNumber({ label, value, tone }: { label: string; value: number; tone: "dark" | "green" | "gray" | "red" | "redOff" }) {
  const styles = {
    dark: "bg-slate-900 text-white",
    green: "bg-green-700 text-white",
    gray: "bg-slate-600 text-white",
    red: "bg-red-600 text-white",
    redOff: "bg-white text-slate-900 border-2 border-slate-300",
  }[tone];
  return (
    <div className={`rounded-2xl p-4 sm:p-5 ${styles}`}>
      <p className="text-sm font-bold opacity-90 sm:text-base">{label}</p>
      <p className="text-6xl font-extrabold tabular-nums leading-none sm:text-7xl">{value}</p>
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
        className={`flex flex-wrap items-center justify-between gap-4 rounded-2xl px-5 py-4 ${
          alarm ? "bg-red-700 text-white" : "bg-amber-400 text-slate-900"
        }`}
      >
        <div>
          <p className="text-xl font-extrabold tracking-wide">{t(alarm ? "event.alarm" : "event.drill")}</p>
          <p className="text-sm font-bold opacity-80">{t("dash.elapsed")}</p>
        </div>
        <ElapsedTimer startedAt={event.started_at} endedAt={null} serverNow={serverNow} className="text-6xl font-extrabold sm:text-7xl" />
        <div>
          {confirmEnd ? (
            <div className="flex items-center gap-2">
              <span className="font-bold">{t("dash.end.confirm")}</span>
              <button onClick={end} disabled={busy} className="min-h-12 rounded-xl bg-slate-900 px-5 font-extrabold text-white disabled:opacity-60">
                {t(alarm ? "dash.end.alarm" : "dash.end.drill")}
              </button>
              <button onClick={() => setConfirmEnd(false)} className="min-h-12 rounded-xl border-2 border-current px-4 font-bold">
                {t("demo.reset.no")}
              </button>
            </div>
          ) : (
            <button onClick={() => setConfirmEnd(true)} className="min-h-12 rounded-xl border-2 border-current px-5 font-extrabold">
              {t(alarm ? "dash.end.alarm" : "dash.end.drill")}
            </button>
          )}
        </div>
      </section>

      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <BigNumber label={t("dash.total")} value={stats.total} tone="dark" />
        <BigNumber label={t("dash.evacuated")} value={stats.present} tone="green" />
        <BigNumber label={t("dash.absent")} value={stats.absent} tone="gray" />
        <BigNumber label={t("dash.missing")} value={stats.missing} tone={stats.missing > 0 ? "red" : "redOff"} />
      </section>

      <section>
        <div className="flex h-4 overflow-hidden rounded-full bg-slate-300" role="img" aria-label={t("dash.pending", { n: stats.unmarked })}>
          <div className="bg-green-700 transition-all duration-500" style={{ width: `${pct(stats.present)}%` }} />
          <div className="bg-slate-600 transition-all duration-500" style={{ width: `${pct(stats.absent)}%` }} />
          <div className="bg-red-600 transition-all duration-500" style={{ width: `${pct(stats.missing)}%` }} />
        </div>
        <p className="mt-1.5 text-sm font-semibold text-slate-600">{t("dash.pending", { n: stats.unmarked })}</p>
      </section>

      <div className="grid gap-4 lg:grid-cols-[1fr_24rem]">
        <section>
          <h2 className="mb-2 text-xl font-extrabold">{t("dash.classes")}</h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {stats.classes.map((c) => (
              <ClassTile key={c.cls.id} c={c} startedAt={event.started_at} />
            ))}
          </div>
        </section>

        <MissingBlock stats={stats} />
      </div>

      <div className="flex justify-end border-t border-slate-300 pt-4 text-sm">
        <ResetDemo onDone={refresh} />
      </div>
    </div>
  );
}

function ClassTile({ c, startedAt }: { c: ClassStat; startedAt: string }) {
  const { t } = useT();
  const style = {
    waiting: "border-2 border-slate-300 bg-white text-slate-900",
    reported: "border-2 border-green-700 bg-green-700 text-white",
    missing: "border-2 border-red-600 bg-red-600 text-white",
  }[c.status];
  const label = { waiting: "dash.class.waiting", reported: "dash.class.reported", missing: "dash.class.missing" }[c.status] as
    | "dash.class.waiting"
    | "dash.class.reported"
    | "dash.class.missing";
  const marked = c.total - c.unmarked;
  return (
    <div className={`flex min-h-36 flex-col justify-between rounded-2xl p-4 transition-colors duration-300 ${style}`}>
      <div className="flex items-start justify-between gap-2">
        <span className="text-4xl font-extrabold leading-none">{c.cls.name}</span>
        <span className="text-lg font-extrabold tabular-nums">
          {marked}/{c.total}
        </span>
      </div>
      <div>
        <p className="text-base font-extrabold leading-tight">{t(label)}</p>
        {c.reportedAt && (
          <p className="text-sm font-semibold tabular-nums opacity-90">{t("dash.reportedAfter", { dur: formatDuration(ms(c.reportedAt) - ms(startedAt)) })}</p>
        )}
        {c.status === "missing" && (
          <p className="text-sm font-semibold opacity-90">
            {t("dash.missing")}: {c.missing}
          </p>
        )}
      </div>
    </div>
  );
}

function MissingBlock({ stats }: { stats: Stats }) {
  const { t } = useT();
  const list = stats.missingList;
  if (list.length === 0) {
    return (
      <section className="self-start rounded-2xl border-2 border-slate-300 bg-white p-5">
        <h2 className="text-xl font-extrabold">{t("dash.missingBlock")}</h2>
        <p className="mt-2 font-semibold text-green-800">{t("dash.missing.none")}</p>
      </section>
    );
  }
  return (
    <section className="self-start rounded-2xl border-2 border-red-600 bg-red-50 p-5">
      <h2 className="flex items-center justify-between text-xl font-extrabold text-red-800">
        {t("dash.missingBlock")}
        <span className="rounded-lg bg-red-600 px-3 py-0.5 text-white">{list.length}</span>
      </h2>
      <ul className="mt-3 divide-y divide-red-200">
        {list.map((m) => (
          <li key={m.studentId} className="py-2.5">
            <p className="text-lg font-extrabold leading-tight">{m.name}</p>
            <p className="mt-0.5 flex flex-wrap items-center gap-x-3 text-sm font-semibold text-red-900">
              <span className="rounded bg-red-600 px-2 py-0.5 text-white">{m.className}</span>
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
