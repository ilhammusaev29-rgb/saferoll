"use client";

import Link from "next/link";
import { LANGS, useT } from "@/lib/i18n";

// Знак «отчитался»: квадрат с галочкой, как на табличках эвакуации
export function Logo() {
  return (
    <span className="flex items-center gap-2 text-lg font-semibold">
      <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
        <rect width="24" height="24" rx="6" fill="#15803d" />
        <path d="M6.5 12.5l3.5 3.5 7.5-7.5" fill="none" stroke="#fff" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      SafeRoll
    </span>
  );
}

export function Header() {
  const { lang, setLang } = useT();
  return (
    <header className="sticky top-0 z-20 border-b border-line bg-card">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4">
        <Link href="/" aria-label="SafeRoll">
          <Logo />
        </Link>
        <div className="flex gap-1 rounded-lg bg-raised p-1" role="group" aria-label="Language">
          {LANGS.map((l) => (
            <button
              key={l.code}
              onClick={() => setLang(l.code)}
              aria-pressed={lang === l.code}
              className={`h-8 min-w-12 rounded-md px-2 text-sm font-medium transition-colors ${
                lang === l.code ? "bg-ink text-white" : "text-ink-2 hover:bg-card"
              }`}
            >
              {l.label}
            </button>
          ))}
        </div>
      </div>
    </header>
  );
}
