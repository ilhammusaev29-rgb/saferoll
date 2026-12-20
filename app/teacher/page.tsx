"use client";

import { useEffect, useState } from "react";
import { ErrorNotice, Loading } from "@/components/Notice";
import { EventBanner } from "@/components/EventBanner";
import { useT, type Key } from "@/lib/i18n";
import { markClassPresent, markStudent, reportClass, setClassRoom } from "@/lib/actions";
import { useSchoolState } from "@/lib/state";
import { formatClock, formatDuration, ms } from "@/lib/time";
import type { Checkin, ClassRow, EventRow, SchoolState, Status } from "@/lib/types";

const LS_CLASS = "saferoll.classId";

export default function TeacherPage() {
  const { t } = useT();
  const { state, error, refresh, serverNow } = useSchoolState();
  const [classId, setClassId] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    // выбранный класс помним на устройстве; читаем после гидрации
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setClassId(localStorage.getItem(LS_CLASS));
    setReady(true);
  }, []);

  const pick = (id: string | null) => {
    setClassId(id);
    if (id) localStorage.setItem(LS_CLASS, id);
    else localStorage.removeItem(LS_CLASS);
  };

  if (error && !state) return <Shell><ErrorNotice error={error} onRetry={refresh} /></Shell>;
  if (!state || !ready) return <Shell><Loading /></Shell>;

  const ev = state.event;
  if (!ev || ev.ended_at) {
    return (
      <Shell>
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
          <p className="text-2xl font-extrabold">{t(ev ? (ev.type === "alarm" ? "event.alarm.ended" : "event.drill.ended") : "event.none")}</p>
          <p className="mt-2 text-slate-600">{t("event.none.hint")}</p>
        </div>
      </Shell>
    );
  }

  const cls = state.classes.find((c) => c.id === classId);
  if (!cls) return <Shell><ClassPicker state={state} onPick={(id) => pick(id)} serverNow={serverNow} /></Shell>;

  return (
    <ClassView
      key={`${ev.id}:${cls.id}`}
      state={state}
      event={ev}
      cls={cls}
      refresh={refresh}
      serverNow={serverNow}
      onChangeClass={() => pick(null)}
    />
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  return <main className="mx-auto w-full max-w-xl flex-1 space-y-3 px-3 pb-8 pt-3">{children}</main>;
}

function ClassPicker({ state, onPick, serverNow }: { state: SchoolState; onPick: (id: string) => void; serverNow: () => number }) {
  const { t } = useT();
  const reportedClasses = new Set<string>();
  for (const c of state.classes) {
    const list = state.students.filter((s) => s.class_id === c.id);
    const cks = new Map(state.checkins.map((k) => [k.student_id, k]));
    if (list.length && list.every((s) => cks.get(s.id)?.class_reported_at)) reportedClasses.add(c.id);
  }
  return (
    <>
      {state.event && <EventBanner event={state.event} serverNow={serverNow} />}
      <h1 className="pt-2 text-3xl font-extrabold">{t("teacher.pickClass")}</h1>
      <div className="grid grid-cols-2 gap-3">
        {state.classes.map((c) => {
          const n = state.students.filter((s) => s.class_id === c.id).length;
          const done = reportedClasses.has(c.id);
          return (
            <button
              key={c.id}
              onClick={() => onPick(c.id)}
              className={`flex min-h-28 flex-col items-start justify-between rounded-2xl border-2 p-4 text-left transition-colors active:scale-[0.98] ${
                done ? "border-green-700 bg-green-50" : "border-slate-300 bg-white hover:border-slate-900"
              }`}
            >
              <span className="text-4xl font-extrabold">{c.name}</span>
              <span className="text-sm font-semibold text-slate-600">
                {done ? t("dash.class.reported") : t("teacher.students", { n })}
              </span>
            </button>
          );
        })}
      </div>
    </>
  );
}

const STATUS_STYLE: Record<Status, { on: string; off: string; row: string }> = {
  present: {
    on: "border-green-700 bg-green-700 text-white",
    off: "border-green-700/40 bg-white text-green-800",
    row: "border-l-green-700",
  },
  absent: {
    on: "border-slate-600 bg-slate-600 text-white",
    off: "border-slate-300 bg-white text-slate-700",
    row: "border-l-slate-500",
  },
  missing: {
    on: "border-red-600 bg-red-600 text-white",
    off: "border-red-300 bg-white text-red-700",
    row: "border-l-red-600",
  },
};
const STATUS_LABEL: Record<Status, Key> = {
  present: "status.present",
  absent: "status.absent",
  missing: "status.missing",
};

function StatusIcon({ status }: { status: Status }) {
  const common = { width: 22, height: 22, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 3, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true };
  if (status === "present") return <svg {...common}><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>;
  if (status === "absent") return <svg {...common}><path d="M6 12h12" /></svg>;
  return <svg {...common}><circle cx="11" cy="11" r="6" /><path d="M16 16l4 4" /></svg>;
}

function ClassView({
  state,
  event,
  cls,
  refresh,
  serverNow,
  onChangeClass,
}: {
  state: SchoolState;
  event: EventRow;
  cls: ClassRow;
  refresh: () => Promise<void>;
  serverNow: () => number;
  onChangeClass: () => void;
}) {
  const { t } = useT();
  const students = state.students.filter((s) => s.class_id === cls.id).sort((a, b) => a.name.localeCompare(b.name, "ru"));
  const checkins = new Map<string, Checkin>(state.checkins.map((k) => [k.student_id, k]));

  const roomKey = `saferoll.room.${event.id}.${cls.id}`;
  const [room, setRoom] = useState(
    () => students.map((s) => checkins.get(s.id)?.room).find(Boolean) ?? localStorage.getItem(roomKey) ?? "",
  );
  const [pending, setPending] = useState<Record<string, Status>>({});
  const [reporting, setReporting] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!failed) return;
    const id = setTimeout(() => setFailed(false), 4000);
    return () => clearTimeout(id);
  }, [failed]);

  const statusOf = (id: string): Status | undefined => pending[id] ?? checkins.get(id)?.status;
  const counts = { present: 0, absent: 0, missing: 0 };
  for (const s of students) {
    const st = statusOf(s.id);
    if (st) counts[st]++;
  }
  const done = counts.present + counts.absent + counts.missing;
  const unmarked = students.length - done;

  const reportedTimes = students.map((s) => checkins.get(s.id)?.class_reported_at).filter((x): x is string => !!x);
  const reported = students.length > 0 && reportedTimes.length === students.length;
  const reportedAt = reported ? reportedTimes.reduce((a, b) => (a < b ? a : b)) : null;

  const mark = async (id: string, status: Status) => {
    if (statusOf(id) === status) return;
    setPending((p) => ({ ...p, [id]: status }));
    try {
      await markStudent(id, status, room);
      await refresh();
    } catch {
      setFailed(true);
    } finally {
      setPending((p) => {
        const next = { ...p };
        delete next[id];
        return next;
      });
    }
  };

  const markAll = async () => {
    try {
      await markClassPresent(cls.id, room);
      await refresh();
    } catch {
      setFailed(true);
    }
  };

  const doReport = async () => {
    setConfirm(false);
    setReporting(true);
    try {
      await reportClass(cls.id, room);
      await refresh();
    } catch {
      setFailed(true);
    } finally {
      setReporting(false);
    }
  };

  const onRoomChange = (v: string) => {
    setRoom(v);
    localStorage.setItem(roomKey, v);
  };
  const saveRoom = () => {
    setClassRoom(cls.id, room).catch(() => setFailed(true));
  };

  return (
    <>
      <main className="mx-auto w-full max-w-xl flex-1 space-y-3 px-3 pb-44 pt-3">
        <EventBanner event={event} serverNow={serverNow} />

        <div className="flex items-center justify-between gap-3">
          <h1 className="text-4xl font-extrabold">{cls.name}</h1>
          <button
            onClick={onChangeClass}
            className="min-h-11 rounded-xl border-2 border-slate-300 bg-white px-4 text-sm font-bold text-slate-700 active:bg-slate-100"
          >
            {t("teacher.changeClass")}
          </button>
        </div>

        <label className="block">
          <span className="mb-1 block text-sm font-bold text-slate-700">{t("teacher.room")}</span>
          <input
            value={room}
            onChange={(e) => onRoomChange(e.target.value)}
            onBlur={saveRoom}
            placeholder={t("teacher.room.ph")}
            maxLength={40}
            enterKeyHint="done"
            className="h-14 w-full rounded-xl border-2 border-slate-300 bg-white px-4 text-xl font-semibold outline-none focus:border-slate-900"
          />
        </label>

        {unmarked > 0 && !reported && (
          <button
            onClick={markAll}
            className="min-h-14 w-full rounded-xl border-2 border-green-700 bg-white px-4 text-base font-bold text-green-800 active:bg-green-50"
          >
            {t("teacher.allPresent")}
          </button>
        )}

        <ul className="space-y-2.5">
          {students.map((s) => {
            const st = statusOf(s.id);
            return (
              <li
                key={s.id}
                className={`rounded-2xl border border-slate-200 border-l-8 bg-white p-3 ${st ? STATUS_STYLE[st].row : "border-l-slate-200"}`}
              >
                <p className="mb-2 text-lg font-bold leading-tight">{s.name}</p>
                <div className="grid grid-cols-3 gap-2">
                  {(["present", "absent", "missing"] as const).map((k) => (
                    <button
                      key={k}
                      onClick={() => mark(s.id, k)}
                      aria-pressed={st === k}
                      className={`flex min-h-[4.5rem] flex-col items-center justify-center gap-1 rounded-xl border-2 px-1 text-center text-sm font-bold leading-tight transition-colors active:scale-[0.97] ${
                        st === k ? STATUS_STYLE[k].on : STATUS_STYLE[k].off
                      }`}
                    >
                      <StatusIcon status={k} />
                      {t(STATUS_LABEL[k])}
                    </button>
                  ))}
                </div>
              </li>
            );
          })}
        </ul>
      </main>

      {/* нижняя панель у большого пальца */}
      <div className="fixed inset-x-0 bottom-0 z-10 border-t border-slate-300 bg-white px-3 pt-2 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-[0_-4px_16px_rgba(15,23,42,0.08)]">
        <div className="mx-auto max-w-xl">
          {reported && reportedAt ? (
            <div className="rounded-xl bg-green-700 px-4 py-3 text-center text-white">
              <p className="text-xl font-extrabold">{t("teacher.reported", { time: formatClock(reportedAt) })}</p>
              <p className="text-sm font-semibold opacity-90">
                {t("teacher.reportedIn", { dur: formatDuration(ms(reportedAt) - ms(event.started_at)) })}
              </p>
            </div>
          ) : (
            <>
              <div className="mb-2 flex items-center justify-between text-sm font-bold">
                <span>{t("teacher.progress", { done, total: students.length })}</span>
                <span className="flex gap-3 tabular-nums">
                  <span className="text-green-700">{counts.present}</span>
                  <span className="text-slate-500">{counts.absent}</span>
                  <span className="text-red-600">{counts.missing}</span>
                </span>
              </div>
              <button
                onClick={() => (unmarked > 0 ? setConfirm(true) : doReport())}
                disabled={reporting}
                className="min-h-16 w-full rounded-xl bg-slate-900 px-4 text-xl font-extrabold text-white transition-colors active:bg-slate-700 disabled:opacity-60"
              >
                {t("teacher.report")}
              </button>
            </>
          )}
        </div>
      </div>

      {confirm && (
        <div className="fixed inset-0 z-30 flex items-end bg-slate-900/60" onClick={() => setConfirm(false)}>
          <div
            role="dialog"
            aria-modal="true"
            className="mx-auto w-full max-w-xl rounded-t-3xl bg-white p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]"
            onClick={(e) => e.stopPropagation()}
          >
            <p className="text-2xl font-extrabold">{t("teacher.confirm.title", { n: unmarked })}</p>
            <p className="mt-1 text-slate-700">{t("teacher.confirm.text")}</p>
            <button onClick={doReport} className="mt-4 min-h-16 w-full rounded-xl bg-red-600 text-lg font-extrabold text-white active:bg-red-700">
              {t("teacher.confirm.yes")}
            </button>
            <button
              onClick={() => setConfirm(false)}
              className="mt-2 min-h-14 w-full rounded-xl border-2 border-slate-300 text-base font-bold text-slate-800 active:bg-slate-100"
            >
              {t("teacher.confirm.no")}
            </button>
          </div>
        </div>
      )}

      {failed && (
        <div role="alert" className="fixed inset-x-3 top-16 z-40 mx-auto max-w-xl rounded-xl bg-red-700 px-4 py-3 text-center font-bold text-white shadow-lg">
          {t("teacher.saveError")}
        </div>
      )}
    </>
  );
}
