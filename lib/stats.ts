import { ms } from "./time";
import type { ClassRow, SchoolState } from "./types";

export type ClassStat = {
  cls: ClassRow;
  total: number;
  present: number;
  absent: number;
  missing: number;
  unmarked: number;
  reportedAt: string | null; // когда класс отчитался (null = ещё нет)
  // missing — есть ненайденные (важнее всего), reported — отчитался, waiting — ждём отчёта
  status: "waiting" | "reported" | "missing";
};

export type MissingItem = { studentId: string; name: string; className: string; room: string | null };

export type Stats = {
  total: number;
  present: number;
  absent: number;
  missing: number;
  unmarked: number;
  classes: ClassStat[];
  missingList: MissingItem[];
};

export function computeStats(state: SchoolState): Stats {
  const checkins = new Map(state.checkins.map((k) => [k.student_id, k]));
  const classes: ClassStat[] = state.classes.map((cls) => {
    const students = state.students.filter((s) => s.class_id === cls.id);
    let present = 0, absent = 0, missing = 0, reported = 0;
    let reportedAt: string | null = null;
    for (const s of students) {
      const k = checkins.get(s.id);
      if (!k) continue;
      if (k.status === "present") present++;
      else if (k.status === "absent") absent++;
      else missing++;
      if (k.class_reported_at) {
        reported++;
        if (!reportedAt || k.class_reported_at < reportedAt) reportedAt = k.class_reported_at;
      }
    }
    const allReported = students.length > 0 && reported === students.length;
    return {
      cls,
      total: students.length,
      present,
      absent,
      missing,
      unmarked: students.length - present - absent - missing,
      reportedAt: allReported ? reportedAt : null,
      status: missing > 0 ? "missing" : allReported ? "reported" : "waiting",
    };
  });

  const classNames = new Map(state.classes.map((c) => [c.id, c.name]));
  const missingList: MissingItem[] = state.students
    .filter((s) => checkins.get(s.id)?.status === "missing")
    .map((s) => ({
      studentId: s.id,
      name: s.name,
      className: classNames.get(s.class_id) ?? "",
      room: checkins.get(s.id)?.room ?? null,
    }))
    .sort((a, b) => a.className.localeCompare(b.className, "ru", { numeric: true }) || a.name.localeCompare(b.name, "ru"));

  const sum = (f: (c: ClassStat) => number) => classes.reduce((a, c) => a + f(c), 0);
  return {
    total: state.students.length,
    present: sum((c) => c.present),
    absent: sum((c) => c.absent),
    missing: sum((c) => c.missing),
    unmarked: sum((c) => c.unmarked),
    classes,
    missingList,
  };
}

// Итоговое время по школе: когда отчитался последний класс (если отчитались все),
// иначе от начала до завершения события.
export function totalEvacuationMs(stats: Stats, startedAt: string, endedAt: string | null, nowMs: number): number {
  const times = stats.classes.map((c) => c.reportedAt);
  if (times.length > 0 && times.every((t): t is string => t !== null)) {
    const last = times.reduce((a, b) => (a > b ? a : b));
    return ms(last) - ms(startedAt);
  }
  return (endedAt ? ms(endedAt) : nowMs) - ms(startedAt);
}
