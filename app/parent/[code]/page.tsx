"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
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
  calm: { card: "border-slate-300 bg-white text-slate-900", icon: "bg-slate-200 text-slate-700" },
  pending: { card: "border-amber-400 bg-amber-50 text-slate-900", icon: "bg-amber-400 text-slate-900" },
  present: { card: "border-green-700 bg-green-700 text-white", icon: "bg-white text-green-700" },
  absent: { card: "border-slate-600 bg-slate-600 text-white", icon: "bg-white text-slate-700" },
  missing: { card: "border-red-600 bg-red-600 text-white", icon: "bg-white text-red-600" },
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

function Icon({ view }: { view: View }) {
  const p = { width: 44, height: 44, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2.6, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true };
  if (view === "present" || view === "calm") return <svg {...p}><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>;
  if (view === "absent") return <svg {...p}><path d="M6 12h12" /></svg>;
  if (view === "missing") return <svg {...p}><circle cx="11" cy="11" r="6" /><path d="M16 16l4 4" /></svg>;
  return <svg {...p}><circle cx="12" cy="12" r="8" /><path d="M12 7.5V12l3 2" /></svg>;
}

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
        <div className="rounded-2xl border-2 border-red-300 bg-red-50 p-6">
          <p className="text-xl font-extrabold text-red-900">{t("parent.notFound")}</p>
          <Link href="/parent" className="mt-4 flex min-h-14 items-center justify-center rounded-xl bg-slate-900 text-lg font-bold text-white">
            {t("parent.enter")}
          </Link>
        </div>
      </Shell>
    );
  }

  const view = viewOf(state);
  const style = STYLE[view];
  const drill = state.event?.type === "drill" && !state.event.ended_at;
  const sub = SUB[view];

  return (
    <Shell>
      <p className="text-sm font-bold uppercase tracking-wide text-slate-500">{t("parent.title")}</p>
      <h1 className="text-3xl font-extrabold leading-tight">{state.name}</h1>
      <p className="mb-4 text-lg font-semibold text-slate-600">{t("parent.class", { c: state.class_name })}</p>

      {drill && (
        <p className="mb-3 rounded-xl bg-amber-400 px-4 py-2.5 text-center font-extrabold text-slate-900">{t("parent.drill")}</p>
      )}

      <section className={`rounded-3xl border-2 p-6 ${style.card}`} aria-live="polite">
        <span className={`mb-4 flex size-20 items-center justify-center rounded-full ${style.icon}`}>
          <Icon view={view} />
        </span>
        <p className="text-3xl font-extrabold leading-tight">{t(TITLE[view])}</p>
        {view === "present" && state.checked_at && (
          <p className="mt-2 text-xl font-bold opacity-90">{t("parent.present.time", { time: formatClock(state.checked_at) })}</p>
        )}
        {sub && <p className="mt-3 text-lg leading-snug opacity-90">{t(sub)}</p>}
      </section>

      <p className="mt-4 text-center text-sm text-slate-500">{t("parent.auto")}</p>
    </Shell>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  return <main className="mx-auto w-full max-w-md flex-1 px-4 py-6">{children}</main>;
}
