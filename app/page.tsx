"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { EventBanner } from "@/components/EventBanner";
import { ClipboardIcon, GridIcon, ShieldIcon } from "@/components/icons";
import { ProductPreview } from "@/components/ProductPreview";
import { ResetDemo } from "@/components/ResetDemo";
import { StartButtons } from "@/components/StartButtons";
import { useT } from "@/lib/i18n";
import { useSchoolState } from "@/lib/state";

const ROLES = [
  { href: "/teacher", title: "role.teacher", desc: "role.teacher.desc", Icon: ClipboardIcon },
  { href: "/dashboard", title: "role.director", desc: "role.director.desc", Icon: GridIcon },
  { href: "/parent", title: "role.parent", desc: "role.parent.desc", Icon: ShieldIcon },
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
          <h1 className="max-w-2xl text-5xl font-medium leading-[1.04] tracking-[-0.02em] sm:text-7xl sm:leading-[1.02] sm:tracking-[-0.03em]">
            {t("home.title")}
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-7 text-ink-2 sm:text-xl sm:leading-8">{t("home.lead")}</p>
        </div>
        <ProductPreview />
      </section>

      <div className="mt-14 grid gap-3 sm:grid-cols-3">
        {ROLES.map(({ href, title, desc, Icon }) => (
          <Link
            key={href}
            href={href}
            className="surface group flex h-44 flex-col justify-between rounded-2xl p-5 transition-colors hover:bg-raised active:bg-raised"
          >
            <span className="flex size-11 items-center justify-center rounded-xl bg-raised text-ink-2 transition-colors group-hover:bg-raised-2 group-hover:text-ink">
              <Icon size={20} />
            </span>
            <span>
              <span className="block text-2xl font-medium">{t(title)}</span>
              <span className="mt-1 block text-base text-ink-2">{t(desc)}</span>
            </span>
          </Link>
        ))}
      </div>

      <section className="surface mt-3 rounded-2xl p-5 sm:p-6">
        {active ? (
          <div className="space-y-3">
            <p className="text-xl font-medium">{t(active.type === "alarm" ? "active.alarm" : "active.drill")}</p>
            <EventBanner event={active} serverNow={serverNow} />
            <Link href="/dashboard" className="flex h-14 items-center justify-center rounded-xl bg-ink px-5 text-lg font-medium text-page">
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
          <p role="alert" className="mt-3 rounded-xl bg-alarm-bg p-3 text-sm font-medium text-alarm-fg">
            {error === "config" ? t("err.config") : `${t("err.load")}: ${error}`}
          </p>
        )}
      </section>

      <footer className="mt-12 flex flex-col gap-4 border-t border-line pt-6 text-sm text-ink-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-xl">{t("demo.note")}</p>
        <ResetDemo onDone={refresh} />
      </footer>
    </main>
  );
}
