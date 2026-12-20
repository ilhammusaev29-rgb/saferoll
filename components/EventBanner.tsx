"use client";

import { useT } from "@/lib/i18n";
import type { EventRow } from "@/lib/types";
import { ElapsedTimer } from "./ElapsedTimer";

// Полоса «Тревога / Учения» с таймером. Тревога красная и живая, учения спокойные с янтарной точкой.
export function EventBanner({ event, serverNow }: { event: EventRow; serverNow: () => number }) {
  const { t } = useT();
  const alarm = event.type === "alarm";
  const ended = event.ended_at !== null;
  const tone = ended ? "border border-line bg-raised text-ink-2" : alarm ? "bg-alarm-deep text-white" : "surface text-ink";
  return (
    <div className={`flex h-16 items-center justify-between gap-3 rounded-xl px-5 ${tone}`}>
      <span className="flex items-center gap-2.5 text-lg font-medium">
        {!ended && <span className={`live-dot size-2.5 rounded-full ${alarm ? "bg-white" : "bg-warn"}`} />}
        {ended ? t(alarm ? "event.alarm.ended" : "event.drill.ended") : t(alarm ? "event.alarm" : "event.drill")}
      </span>
      <ElapsedTimer startedAt={event.started_at} endedAt={event.ended_at} serverNow={serverNow} className="text-2xl font-medium" />
    </div>
  );
}
