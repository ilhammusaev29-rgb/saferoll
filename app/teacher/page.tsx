"use client";

import { useEffect, useState } from "react";
import { CheckIcon, MinusIcon, SearchIcon } from "@/components/icons";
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
        <div className="rounded-2xl border border-line bg-card p-8 text-center">
          <p className="text-2xl font-medium">{t(ev ? (ev.type === "alarm" ? "event.alarm.ended" : "event.drill.ended") : "event.none")}</p>
          <p className="mt-2 text-ink-2">{t("event.none.hint")}</p>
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
  return <main className="mx-auto w-full max-w-xl flex-1 space-y-4 px-4 pb-8 pt-4">{children}</main>;
}

function ClassPicker({ state, onPick, serverNow }: { state: SchoolState; onPick: (id: string) => void; serverNow: () => number }) {
  const { t } = useT();
  const reportedClasses = new Set<string>();
  const cks = new Map(state.checkins.map((k) => [k.student_id, k]));
  for (const c of state.classes) {
    const list = state.students.filter((s) => s.class_id === c.id);
    if (list.length && list.every((s) => cks.get(s.id)?.class_reported_at)) reportedClasses.add(c.id);
  }
  return (
    <>
      {state.event && <EventBanner event={state.event} serverNow={serverNow} />}
      <h1 className="pt-2 text-3xl font-medium">{t("teacher.pickClass")}</h1>
      <div className="grid grid-cols-2 gap-3">
        {state.classes.map((c) => {
          const n = state.students.filter((s) => s.class_id === c.id).length;
          const done = reportedClasses.has(c.id);
          return (
            <button
              key={c.id}
              onClick={() => onPick(c.id)}
              className={`flex h-28 flex-col items-start justify-between rounded-2xl border p-4 text-left transition-colors active:scale-[0.98] ${
                done ? "border-safe bg-safe-bg" : "border-line bg-card hover:bg-raised"
              }`}
            >
              <span className="text-4xl font-medium leading-none">{c.name}</span>
              <span className={`flex items-center gap-1.5 text-sm ${done ? "text-safe" : "text-ink-2"}`}>
                {done && <CheckIcon size={16} />}
                {done ? t("dash.class.reported") : t("teacher.students", { n })}
              </span>
            </button>
          );
        })}
      </div>
    </>
  );
}

// Выбранная кнопка заливается цветом статуса, остальные нейтральные: ряд читается с одного взгляда
const STATUS_STYLE: Record<Status, { on: string; bar: string }> = {
  present: { on: "border-safe bg-safe text-white", bar: "border-l-safe" },
  absent: { on: "border-ink-2 bg-ink-2 text-white", bar: "border-l-ink-2" },
  missing: { on: "border-alarm bg-alarm text-white", bar: "border-l-alarm" },
};
const STATUS_LABEL: Record<Status, Key> = {
  present: "status.present",
  absent: "status.absent",
  missing: "status.missing",
};
const STATUS_ICON = { present: CheckIcon, absent: MinusIcon, missing: SearchIcon };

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
      <main className="mx-auto w-full max-w-xl flex-1 space-y-4 px-4 pb-44 pt-4">
        <EventBanner event={event} serverNow={serverNow} />

        <div className="flex items-center justify-between gap-3">
          <h1 className="text-4xl font-medium">{cls.name}</h1>
          <button
            onClick={onChangeClass}
            className="h-11 rounded-xl border border-line bg-card px-4 text-sm font-medium text-ink transition-colors hover:bg-raised active:bg-raised"
          >
            {t("teacher.changeClass")}
          </button>
        </div>

        <label className="block">
          <span className="mb-1 block text-sm text-ink-2">{t("teacher.room")}</span>
          <input
            value={room}
            onChange={(e) => onRoomChange(e.target.value)}
            onBlur={saveRoom}
            placeholder={t("teacher.room.ph")}
            maxLength={40}
            enterKeyHint="done"
            className="h-14 w-full rounded-xl border border-line bg-card px-4 text-xl outline-none focus:border-ink"
          />
        </label>

        {unmarked > 0 && !reported && (
          <button
            onClick={markAll}
            className="h-14 w-full rounded-xl border border-safe bg-card px-4 text-base font-medium text-safe transition-colors hover:bg-safe-bg active:bg-safe-bg"
          >
            {t("teacher.allPresent")}
          </button>
        )}

        <ul className="space-y-3">
          {students.map((s) => {
            const st = statusOf(s.id);
            return (
              <li
                key={s.id}
                className={`rounded-2xl border border-l-4 border-line bg-card p-3 ${st ? STATUS_STYLE[st].bar : "border-l-transparent"}`}
              >
                <p className="mb-2 text-lg font-medium leading-6">{s.name}</p>
                <div className="grid grid-cols-3 gap-2">
                  {(["present", "absent", "missing"] as const).map((k) => {
                    const Icon = STATUS_ICON[k];
                    return (
                      <button
                        key={k}
                        onClick={() => mark(s.id, k)}
                        aria-pressed={st === k}
                        className={`flex h-[72px] flex-col items-center justify-center gap-1 rounded-lg border px-1 text-center text-sm font-medium leading-4 transition-colors active:scale-[0.97] ${
                          st === k ? STATUS_STYLE[k].on : "border-line bg-card text-ink-2 hover:bg-raised"
                        }`}
                      >
                        <Icon />
                        {t(STATUS_LABEL[k])}
                      </button>
                    );
                  })}
                </div>
              </li>
            );
          })}
        </ul>
      </main>

      {/* нижняя панель у большого пальца */}
      <div className="fixed inset-x-0 bottom-0 z-10 border-t border-line bg-card px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <div className="mx-auto max-w-xl">
          {reported && reportedAt ? (
            <div className="flex items-center gap-3 rounded-xl bg-safe px-4 py-3 text-white">
              <CheckIcon size={28} />
              <div>
                <p className="text-lg font-semibold leading-6">{t("teacher.reported", { time: formatClock(reportedAt) })}</p>
                <p className="text-sm text-white/90">
                  {t("teacher.reportedIn", { dur: formatDuration(ms(reportedAt) - ms(event.started_at)) })}
                </p>
              </div>
            </div>
          ) : (
            <>
              <div className="mb-2 flex items-center justify-between text-sm">
                <span className="text-ink-2">{t("teacher.progress", { done, total: students.length })}</span>
                <span className="flex gap-3 font-medium tabular-nums">
                  <span className="text-safe">{counts.present}</span>
                  <span className="text-ink-2">{counts.absent}</span>
                  <span className="text-alarm">{counts.missing}</span>
                </span>
              </div>
              <button
                onClick={() => (unmarked > 0 ? setConfirm(true) : doReport())}
                disabled={reporting}
                className="h-16 w-full rounded-xl bg-ink px-4 text-xl font-semibold text-white transition-colors active:bg-ink-2 disabled:opacity-60"
              >
                {t("teacher.report")}
              </button>
            </>
          )}
        </div>
      </div>

      {confirm && (
        <div className="fixed inset-0 z-30 flex items-end bg-ink/50" onClick={() => setConfirm(false)}>
          <div
            role="dialog"
            aria-modal="true"
            className="mx-auto w-full max-w-xl rounded-t-2xl bg-card p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]"
            onClick={(e) => e.stopPropagation()}
          >
            <p className="text-2xl font-medium">{t("teacher.confirm.title", { n: unmarked })}</p>
            <p className="mt-1 text-ink-2">{t("teacher.confirm.text")}</p>
            <button onClick={doReport} className="mt-5 h-16 w-full rounded-xl bg-alarm text-lg font-semibold text-white active:bg-alarm-deep">
              {t("teacher.confirm.yes")}
            </button>
            <button
              onClick={() => setConfirm(false)}
              className="mt-2 h-14 w-full rounded-xl border border-line text-base font-medium text-ink active:bg-raised"
            >
              {t("teacher.confirm.no")}
            </button>
          </div>
        </div>
      )}

      {failed && (
        <div role="alert" className="fixed inset-x-4 top-16 z-40 mx-auto max-w-xl rounded-xl bg-alarm-deep px-4 py-3 text-center font-medium text-white">
          {t("teacher.saveError")}
        </div>
      )}
    </>
  );
}
