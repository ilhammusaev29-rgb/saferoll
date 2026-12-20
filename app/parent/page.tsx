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
      <h1 className="text-4xl font-medium">{t("parent.enter")}</h1>
      <form onSubmit={submit} className="mt-6 space-y-3">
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
          className="surface h-20 w-full rounded-2xl px-4 text-center text-4xl font-medium uppercase tracking-[0.3em] outline-none placeholder:text-ink-3/40 focus:border-ink-2"
        />
        <button
          type="submit"
          disabled={!code.trim()}
          className="h-16 w-full rounded-xl bg-ink text-xl font-medium text-page transition-colors active:bg-ink-2 disabled:opacity-30"
        >
          {t("parent.open")}
        </button>
      </form>
      <p className="mt-4 text-sm text-ink-2">{t("parent.hint", { code: DEMO_CODE })}</p>
    </main>
  );
}
