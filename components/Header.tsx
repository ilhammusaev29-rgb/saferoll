"use client";

import Link from "next/link";
import { LANGS, useT } from "@/lib/i18n";

export function Logo() {
  return (
    <span className="flex items-center gap-2 text-xl font-extrabold tracking-tight">
      <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true">
        <rect width="28" height="28" rx="8" fill="#15803d" />
        <path d="M7 14.5l4.5 4.5L21 9.5" fill="none" stroke="#fff" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      SafeRoll
    </span>
  );
}

export function Header() {
  const { lang, setLang } = useT();
  return (
    <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-2.5">
        <Link href="/" aria-label="SafeRoll">
          <Logo />
        </Link>
        <div className="flex rounded-lg border border-slate-300 bg-slate-100 p-0.5" role="group" aria-label="Language">
          {LANGS.map((l) => (
            <button
              key={l.code}
              onClick={() => setLang(l.code)}
              aria-pressed={lang === l.code}
              className={`min-w-12 rounded-md px-2.5 py-1.5 text-sm font-bold transition-colors ${
                lang === l.code ? "bg-slate-900 text-white" : "text-slate-700 hover:bg-white"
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
