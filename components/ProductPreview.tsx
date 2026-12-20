"use client";

import { ClassTile } from "@/components/ClassTile";
import { useT } from "@/lib/i18n";
import type { ClassStat } from "@/lib/stats";

// Превью панели директора с вымышленными данными: показывает, что получает школа.
const START = "2026-01-01T10:00:00.000Z";
const at = (sec: number) => new Date(Date.parse(START) + sec * 1000).toISOString();
const cls = (id: string) => ({ id, name: id });

const SAMPLE: ClassStat[] = [
  { cls: cls("9А"), total: 17, present: 16, absent: 1, missing: 0, unmarked: 0, reportedAt: at(108), status: "reported" },
  { cls: cls("9Б"), total: 18, present: 18, absent: 0, missing: 0, unmarked: 0, reportedAt: at(123), status: "reported" },
  { cls: cls("10А"), total: 16, present: 15, absent: 0, missing: 1, unmarked: 0, reportedAt: at(130), status: "missing" },
  { cls: cls("10Б"), total: 19, present: 12, absent: 0, missing: 0, unmarked: 7, reportedAt: null, status: "waiting" },
  { cls: cls("11А"), total: 17, present: 6, absent: 0, missing: 0, unmarked: 11, reportedAt: null, status: "waiting" },
  { cls: cls("11Б"), total: 16, present: 0, absent: 0, missing: 0, unmarked: 16, reportedAt: null, status: "waiting" },
];

export function ProductPreview() {
  const { t } = useT();
  return (
    <div aria-hidden="true" className="select-none rounded-[28px] border border-line bg-raised p-3 shadow-[0_40px_80px_-40px_rgb(0_0_0/0.8)]">
      <div className="mb-3 flex h-12 items-center justify-between px-2">
        <span className="flex items-center gap-2.5 font-medium">
          <span className="size-2.5 rounded-full bg-warn" />
          {t("event.drill")}
        </span>
        <span className="text-2xl font-medium tabular-nums">02:41</span>
      </div>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3">
        {SAMPLE.map((c, i) => (
          <div key={c.cls.id} className={i > 3 ? "hidden sm:block" : undefined}>
            <ClassTile c={c} startedAt={START} />
          </div>
        ))}
      </div>
      <div className="mt-2 flex items-center justify-between rounded-2xl border border-alarm-line bg-alarm-bg px-4 py-3 sm:mt-3">
        <div>
          <p className="font-medium leading-6">Нургалиев Арман</p>
          <p className="text-sm text-ink-2">{t("dash.col.room")}: 214</p>
        </div>
        <span className="rounded-lg bg-alarm px-2.5 py-1 text-sm font-medium text-white">10А</span>
      </div>
    </div>
  );
}
