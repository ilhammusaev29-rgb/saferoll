"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { EventBanner } from "@/components/EventBanner";
import { ResetDemo } from "@/components/ResetDemo";
import { StartButtons } from "@/components/StartButtons";
import { useT } from "@/lib/i18n";
import { useSchoolState } from "@/lib/state";

const ROLES = [
  { href: "/teacher", title: "role.teacher", desc: "role.teacher.desc" },
  { href: "/dashboard", title: "role.director", desc: "role.director.desc" },
  { href: "/parent", title: "role.parent", desc: "role.parent.desc" },
] as const;

export default function Home() {
  const { t } = useT();
  const router = useRouter();
  const { state, error, refresh, serverNow } = useSchoolState();
  const active = state?.event && !state.event.ended_at ? state.event : null;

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
            <StartButtons disabled={!state} onStarted={() => router.push("/dashboard")} />
            <p className="mt-3 text-sm text-slate-600">{t("start.hint")}</p>
          </>
        )}
        {error && (
          <p role="alert" className="mt-3 rounded-lg bg-red-50 p-3 text-sm font-semibold text-red-800">
            {error === "config" ? t("err.config") : `${t("err.load")}: ${error}`}
          </p>
        )}
      </section>

      <footer className="mt-10 flex flex-col gap-4 border-t border-slate-300 pt-5 text-sm text-slate-600 sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-xl">{t("demo.note")}</p>
        <ResetDemo onDone={refresh} />
      </footer>
    </main>
  );
}
