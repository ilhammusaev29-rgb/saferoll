"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useT } from "@/lib/i18n";

const DEMO_CODE = "S6FX69";

export default function ParentEnter() {
  const { t } = useT();
  const router = useRouter();
  const [code, setCode] = useState("");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const c = code.trim().toUpperCase();
    if (c) router.push(`/parent/${encodeURIComponent(c)}`);
  };

  return (
    <main className="mx-auto w-full max-w-md flex-1 px-4 py-10">
      <h1 className="text-3xl font-extrabold">{t("parent.enter")}</h1>
      <form onSubmit={submit} className="mt-5 space-y-3">
        <input
          value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase())}
          autoFocus
          autoCapitalize="characters"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          maxLength={12}
          placeholder="XXXXXX"
          aria-label={t("parent.enter")}
          className="h-16 w-full rounded-xl border-2 border-slate-400 bg-white px-4 text-center text-3xl font-extrabold uppercase tracking-[0.3em] outline-none focus:border-slate-900"
        />
        <button
          type="submit"
          disabled={!code.trim()}
          className="min-h-16 w-full rounded-xl bg-slate-900 text-xl font-extrabold text-white active:bg-slate-700 disabled:opacity-40"
        >
          {t("parent.open")}
        </button>
      </form>
      <p className="mt-4 text-sm text-slate-600">
        {t("parent.hint", { code: DEMO_CODE })}
      </p>
    </main>
  );
}
