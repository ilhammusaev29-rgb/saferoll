"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { EventBanner } from "@/components/EventBanner";
import { ProductPreview } from "@/components/ProductPreview";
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
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6 sm:py-16">
      <section className="grid items-center gap-10 lg:grid-cols-[1fr_32rem] lg:gap-16">
        <div>
          <h1 className="max-w-xl text-4xl font-medium leading-[1.1] tracking-[-0.02em] sm:text-6xl sm:leading-[1.05] sm:tracking-[-0.03em]">
            {t("home.title")}
          </h1>
          <p className="mt-5 max-w-xl text-lg leading-7 text-ink-2 sm:text-xl sm:leading-8">{t("home.lead")}</p>
        </div>
        <ProductPreview />
      </section>

      <div className="mt-12 grid gap-3 sm:grid-cols-3">
        {ROLES.map((r) => (
          <Link
            key={r.href}
            href={r.href}
            className="flex h-32 flex-col justify-between rounded-2xl border border-line bg-card p-5 transition-colors hover:bg-raised active:bg-raised"
          >
            <span className="text-2xl font-medium">{t(r.title)}</span>
            <span className="text-base text-ink-2">{t(r.desc)}</span>
          </Link>
        ))}
      </div>

      <section className="mt-4 rounded-2xl border border-line bg-card p-5">
        {active ? (
          <div className="space-y-3">
            <p className="text-xl font-medium">{t(active.type === "alarm" ? "active.alarm" : "active.drill")}</p>
            <EventBanner event={active} serverNow={serverNow} />
            <Link href="/dashboard" className="flex h-14 items-center justify-center rounded-xl bg-ink px-5 text-lg font-semibold text-white">
              {t("active.open")}
            </Link>
          </div>
        ) : (
          <>
            <StartButtons disabled={!state} onStarted={() => router.push("/dashboard")} />
            <p className="mt-3 text-sm text-ink-2">{t("start.hint")}</p>
          </>
        )}
        {error && (
          <p role="alert" className="mt-3 rounded-lg bg-alarm-bg p-3 text-sm font-medium text-alarm-deep">
            {error === "config" ? t("err.config") : `${t("err.load")}: ${error}`}
          </p>
        )}
      </section>

      <footer className="mt-12 flex flex-col gap-4 border-t border-line pt-6 text-sm text-ink-2 sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-xl">{t("demo.note")}</p>
        <ResetDemo onDone={refresh} />
      </footer>
    </main>
  );
}
