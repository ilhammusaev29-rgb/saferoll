"use client";

import Link from "next/link";
import { LANGS, useT } from "@/lib/i18n";

// Знак «отчитался»: скруглённый квадрат с галочкой, как на табличках эвакуации
export function Logo() {
  return (
    <span className="flex items-center gap-2.5 text-lg font-semibold">
      <svg width="28" height="28" viewBox="0 0 24 24" aria-hidden="true">
        <rect width="24" height="24" rx="7" fill="#34d399" />
        <path d="M6.5 12.5l3.5 3.5 7.5-7.5" fill="none" stroke="#09090b" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      SafeRoll
    </span>
  );
}

export function Header() {
  const { lang, setLang } = useT();
  return (
    <header className="sticky top-0 z-20 border-b border-line bg-page/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link href="/" aria-label="SafeRoll">
          <Logo />
        </Link>
        <div className="flex gap-0.5 rounded-full border border-line bg-card p-1" role="group" aria-label="Language">
          {LANGS.map((l) => (
            <button
              key={l.code}
              onClick={() => setLang(l.code)}
              aria-pressed={lang === l.code}
              className={`h-8 min-w-12 rounded-full px-3 text-sm font-medium transition-colors ${
                lang === l.code ? "bg-ink text-page" : "text-ink-2 hover:text-ink"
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
