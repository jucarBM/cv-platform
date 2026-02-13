"use client";

import type { Language } from "@/types/resume";

interface LanguageToggleProps {
    readonly lang: Language;
    readonly onToggle: (lang: Language) => void;
}

const LANGUAGES: readonly Language[] = ["en", "es"] as const;
const LABELS: Record<Language, string> = { en: "EN", es: "ES" };

export function LanguageToggle({ lang, onToggle }: LanguageToggleProps) {
    return (
        <div className="flex items-center gap-1 text-sm font-mono">
            {LANGUAGES.map((l, i) => (
                <span key={l} className="flex items-center gap-1">
                    {i > 0 && <span className="text-slate-300">/</span>}
                    <button
                        onClick={() => onToggle(l)}
                        className={`px-1 transition-colors cursor-pointer ${lang === l
                                ? "font-bold text-slate-900"
                                : "text-slate-400 hover:text-slate-600"
                            }`}
                    >
                        {LABELS[l]}
                    </button>
                </span>
            ))}
        </div>
    );
}
