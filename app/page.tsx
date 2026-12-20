"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { EventBanner } from "@/components/EventBanner";
import { resetDemo, startEvent } from "@/lib/actions";
import { useT } from "@/lib/i18n";
import { useSchoolState } from "@/lib/state";

const ROLES = [
  { href: "/teacher", title: "role.teacher", desc: "role.teacher.desc", n: "1" },
  { href: "/dashboard", title: "role.director", desc: "role.director.desc", n: "2" },
  { href: "/parent", title: "role.parent", desc: "role.parent.desc", n: "3" },
] as const;

export default function Home() {
  const { t } = useT();
  const router = useRouter();
  const { state, error, refresh, serverNow } = useSchoolState();
  const [busy, setBusy] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [fail, setFail] = useState<string | null>(null);

  const active = state?.event && !state.event.ended_at ? state.event : null;

  const start = async (type: "alarm" | "drill") => {
    setBusy(true);
    setFail(null);
    try {
      await startEvent(type);
      router.push("/dashboard");
    } catch (e) {
      setFail(e instanceof Error ? e.message : String(e));
      setBusy(false);
    }
  };

  const reset = async () => {
    setBusy(true);
    try {
      await resetDemo();
      await refresh();
      setConfirmReset(false);
    } catch (e) {
      setFail(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-8 sm:py-14">
      <h1 className="max-w-3xl text-4xl font-extrabold leading-[1.1] tracking-tight sm:text-6xl">{t("home.title")}</h1>
      <p className="mt-4 max-w-2xl text-lg text-slate-700 sm:text-xl">{t("home.lead")}</p>

      <div className="mt-8 grid gap-3 sm:grid-cols-3">
        {ROLES.map((r) => (
          <Link
            key={r.href}
            href={r.href}
            className="group flex min-h-32 flex-col justify-between rounded-2xl border-2 border-slate-900 bg-white p-5 transition-colors hover:bg-slate-900 hover:text-white active:bg-slate-900 active:text-white"
          >
            <span className="text-2xl font-extrabold">{t(r.title)}</span>
            <span className="mt-4 text-base text-slate-600 group-hover:text-slate-300 group-active:text-slate-300">{t(r.desc)}</span>
          </Link>
        ))}
      </div>

      <section className="mt-10 rounded-2xl border border-slate-300 bg-white p-5">
        {active ? (
          <div className="space-y-3">
            <p className="text-xl font-extrabold">{t(active.type === "alarm" ? "active.alarm" : "active.drill")}</p>
            <EventBanner event={active} serverNow={serverNow} />
            <Link href="/dashboard" className="flex min-h-14 items-center justify-center rounded-xl bg-slate-900 px-5 text-lg font-bold text-white">
              {t("active.open")}
            </Link>
          </div>
        ) : (
          <>
            <div className="grid gap-3 sm:grid-cols-2">
              <button
                disabled={busy || !state}
                onClick={() => start("alarm")}
                className="min-h-20 rounded-xl bg-red-700 px-5 text-2xl font-extrabold text-white transition-colors hover:bg-red-800 active:bg-red-900 disabled:opacity-50"
              >
                {t("start.alarm")}
              </button>
              <button
                disabled={busy || !state}
                onClick={() => start("drill")}
                className="min-h-20 rounded-xl bg-amber-400 px-5 text-2xl font-extrabold text-slate-900 transition-colors hover:bg-amber-300 active:bg-amber-500 disabled:opacity-50"
              >
                {t("start.drill")}
              </button>
            </div>
            <p className="mt-3 text-sm text-slate-600">{t("start.hint")}</p>
          </>
        )}
        {(fail || error) && (
          <p role="alert" className="mt-3 rounded-lg bg-red-50 p-3 text-sm font-semibold text-red-800">
            {(fail ?? error) === "config" ? t("err.config") : `${t("err.load")}: ${fail ?? error}`}
          </p>
        )}
      </section>

      <footer className="mt-10 flex flex-col gap-4 border-t border-slate-300 pt-5 text-sm text-slate-600 sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-xl">{t("demo.note")}</p>
        {confirmReset ? (
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-semibold text-slate-800">{t("demo.reset.confirm")}</span>
            <button onClick={reset} disabled={busy} className="min-h-11 rounded-lg bg-red-700 px-4 font-bold text-white">
              {t("demo.reset.yes")}
            </button>
            <button onClick={() => setConfirmReset(false)} className="min-h-11 rounded-lg border border-slate-400 px-4 font-bold text-slate-800">
              {t("demo.reset.no")}
            </button>
          </div>
        ) : (
          <button onClick={() => setConfirmReset(true)} className="min-h-11 shrink-0 rounded-lg border border-slate-400 bg-white px-4 font-bold text-slate-800 hover:bg-slate-100">
            {t("demo.reset")}
          </button>
        )}
      </footer>
    </main>
  );
}
