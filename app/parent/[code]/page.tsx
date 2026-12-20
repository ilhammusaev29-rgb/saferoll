"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { CheckIcon, ClockIcon, MinusIcon, SearchIcon } from "@/components/icons";
import { ErrorNotice, Loading } from "@/components/Notice";
import { useT, type Key } from "@/lib/i18n";
import { useParentState } from "@/lib/state";
import { formatClock } from "@/lib/time";
import type { ParentState } from "@/lib/types";

type View = "calm" | "pending" | "present" | "absent" | "missing";

function viewOf(p: ParentState): View {
  const ev = p.event;
  if (!ev) return "calm";
  if (p.status) return p.status;
  return ev.ended_at ? "calm" : "pending";
}

const STYLE: Record<View, { card: string; icon: string }> = {
  calm: { card: "surface text-ink", icon: "bg-raised text-ink-2" },
  pending: { card: "border border-warn-line bg-warn-bg text-ink", icon: "bg-warn text-page" },
  present: { card: "bg-safe text-page", icon: "bg-page text-safe" },
  absent: { card: "bg-ink-2 text-page", icon: "bg-page text-ink-2" },
  missing: { card: "bg-alarm text-white", icon: "bg-white text-alarm" },
};

const TITLE: Record<View, Key> = {
  calm: "parent.calm",
  pending: "parent.pending",
  present: "parent.present",
  absent: "parent.absent",
  missing: "parent.missing",
};
const SUB: Partial<Record<View, Key>> = {
  calm: "parent.calm.sub",
  pending: "parent.pending.sub",
  absent: "parent.absent.sub",
  missing: "parent.missing.sub",
};
const ICON = { calm: CheckIcon, pending: ClockIcon, present: CheckIcon, absent: MinusIcon, missing: SearchIcon };

export default function ParentStatus() {
  const { t } = useT();
  const params = useParams<{ code: string }>();
  const code = decodeURIComponent(params.code ?? "").toUpperCase();
  const { state, loaded, error, refresh } = useParentState(code);

  if (error && !loaded) {
    return <Shell><ErrorNotice error={error} onRetry={refresh} /></Shell>;
  }
  if (!loaded) return <Shell><Loading /></Shell>;

  if (!state) {
    return (
      <Shell>
        <div className="rounded-2xl border border-alarm-line bg-alarm-bg p-6">
          <p className="text-xl font-medium">{t("parent.notFound")}</p>
          <Link href="/parent" className="mt-5 flex h-14 items-center justify-center rounded-xl bg-ink text-lg font-medium text-page">
            {t("parent.enter")}
          </Link>
        </div>
      </Shell>
    );
  }

  const view = viewOf(state);
  const style = STYLE[view];
  const Icon = ICON[view];
  const drill = state.event?.type === "drill" && !state.event.ended_at;
  const sub = SUB[view];

  return (
    <Shell>
      <p className="text-sm text-ink-3">{t("parent.title")}</p>
      <h1 className="mt-1 text-3xl font-medium leading-9">{state.name}</h1>
      <p className="mb-4 text-lg text-ink-2">{t("parent.class", { c: state.class_name })}</p>

      {drill && (
        <p className="surface mb-3 flex items-center gap-2.5 rounded-2xl px-4 py-3 font-medium">
          <span className="size-2.5 shrink-0 rounded-full bg-warn" />
          {t("parent.drill")}
        </p>
      )}

      <section className={`rounded-3xl p-7 transition-colors duration-300 ${style.card}`} aria-live="polite">
        <span className={`mb-6 flex size-16 items-center justify-center rounded-[18px] ${style.icon}`}>
          <Icon size={32} />
        </span>
        <p className="text-4xl font-medium leading-[1.1]">{t(TITLE[view])}</p>
        {view === "present" && state.checked_at && (
          <p className="mt-3 text-lg text-page/80">{t("parent.present.time", { time: formatClock(state.checked_at) })}</p>
        )}
        {sub && <p className={`mt-3 text-lg leading-7 ${view === "calm" || view === "pending" ? "text-ink-2" : view === "missing" ? "text-white/90" : "text-page/80"}`}>{t(sub)}</p>}
      </section>

      <p className="mt-4 text-center text-sm text-ink-3">{t("parent.auto")}</p>
    </Shell>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  return <main className="mx-auto w-full max-w-md flex-1 px-4 py-6">{children}</main>;
}
