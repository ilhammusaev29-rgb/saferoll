"use client";

import { useT } from "@/lib/i18n";
import type { EventRow } from "@/lib/types";
import { ElapsedTimer } from "./ElapsedTimer";

// Полоса «ТРЕВОГА / УЧЕНИЯ» с таймером. Тревога красная, учения жёлтые, чтобы не перепутать.
export function EventBanner({ event, serverNow }: { event: EventRow; serverNow: () => number }) {
  const { t } = useT();
  const alarm = event.type === "alarm";
  const ended = event.ended_at !== null;
  return (
    <div
      className={`flex items-center justify-between gap-3 rounded-xl px-4 py-3 ${
        ended ? "bg-slate-700 text-white" : alarm ? "bg-red-700 text-white" : "bg-amber-400 text-slate-900"
      }`}
    >
      <span className="text-lg font-extrabold tracking-wide">
        {ended ? t(alarm ? "event.alarm.ended" : "event.drill.ended") : t(alarm ? "event.alarm" : "event.drill")}
      </span>
      <ElapsedTimer
        startedAt={event.started_at}
        endedAt={event.ended_at}
        serverNow={serverNow}
        className="text-2xl font-extrabold"
      />
    </div>
  );
}
