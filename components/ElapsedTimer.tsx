"use client";

import { useEffect, useState } from "react";
import { formatDuration, ms } from "@/lib/time";

// Таймер тикает отдельно, чтобы не перерисовывать всю страницу каждую секунду.
// serverNow учитывает расхождение часов устройства и сервера.
export function ElapsedTimer({
  startedAt,
  endedAt,
  serverNow,
  className,
}: {
  startedAt: string;
  endedAt: string | null;
  serverNow: () => number;
  className?: string;
}) {
  const [, setTick] = useState(0);
  useEffect(() => {
    if (endedAt) return;
    const id = setInterval(() => setTick((n) => n + 1), 500);
    return () => clearInterval(id);
  }, [endedAt]);
  const end = endedAt ? ms(endedAt) : serverNow();
  return <span className={`tabular-nums ${className ?? ""}`}>{formatDuration(end - ms(startedAt))}</span>;
}
