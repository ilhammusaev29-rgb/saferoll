"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { getSupabase } from "./supabase";
import type { ParentState, SchoolState } from "./types";

const POLL_MS = 3000;

type Source<T> = { state: T | null; loaded: boolean; error: string | null; live: boolean; refresh: () => Promise<void>; serverNow: () => number };

// Общий механизм: загрузка через RPC + Supabase Realtime + поллинг как страховка.
function useLiveRpc<T extends { now: string }>(
  fn: string,
  args: Record<string, unknown> | undefined,
  tables: string[],
  channelName: string,
): Source<T> {
  const [state, setState] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [live, setLive] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const offset = useRef(0); // серверное время минус локальное
  const seq = useRef(0);
  const argsKey = JSON.stringify(args ?? {});

  const refresh = useCallback(async () => {
    const sb = getSupabase();
    if (!sb) {
      setError("config");
      return;
    }
    const my = ++seq.current;
    const { data, error: err } = await sb.rpc(fn, JSON.parse(argsKey));
    if (my !== seq.current) return; // пришёл устаревший ответ
    if (err) {
      setError(err.message);
      return;
    }
    if (data && typeof data === "object" && "now" in data) {
      offset.current = Date.parse((data as T).now) - Date.now();
    }
    setError(null);
    setState(data as T | null);
    setLoaded(true);
  }, [fn, argsKey]);

  useEffect(() => {
    const sb = getSupabase();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void refresh();
    if (!sb) return;

    let timer: ReturnType<typeof setTimeout> | undefined;
    const soon = () => {
      clearTimeout(timer);
      timer = setTimeout(() => void refresh(), 120);
    };

    // уникальное имя канала на каждый запуск эффекта: иначе в React Strict Mode старый канал ещё закрывается
    let ch = sb.channel(`${channelName}-${Math.random().toString(36).slice(2, 8)}`);
    for (const table of tables) {
      ch = ch.on("postgres_changes", { event: "*", schema: "public", table }, soon);
    }
    ch.subscribe((status) => setLive(status === "SUBSCRIBED"));

    const poll = setInterval(() => void refresh(), POLL_MS);
    const onVisible = () => document.visibilityState === "visible" && void refresh();
    document.addEventListener("visibilitychange", onVisible);

    return () => {
      clearTimeout(timer);
      clearInterval(poll);
      document.removeEventListener("visibilitychange", onVisible);
      void sb.removeChannel(ch);
    };
    // tables — константы вызывающего кода
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [refresh, channelName]);

  const serverNow = useCallback(() => Date.now() + offset.current, []);
  return { state, loaded, error, live, refresh, serverNow };
}

export function useSchoolState(): Source<SchoolState> {
  return useLiveRpc<SchoolState>("get_state", undefined, ["checkins", "events"], "saferoll-school");
}

// state === null при loaded === true означает «код не найден»
export function useParentState(code: string): Source<ParentState> {
  return useLiveRpc<ParentState>("parent_status", { p_code: code }, ["checkins", "events"], `saferoll-parent-${code}`);
}
