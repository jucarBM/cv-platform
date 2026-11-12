import { Briefcase, FileText } from "lucide-react";
import type { Language, ResumeData, ExperienceEntry } from "@/types/resume";
import { localized, localizedArray } from "@/lib/utils";

const ICON_SIZE = 18;

/** Section title aligned with sidebar */
function SectionTitle({ icon: Icon, label }: { readonly icon: React.ComponentType<{ size: number; className?: string }>; readonly label: string }) {
    return (
        <div className="flex items-center gap-2 mb-6 border-b border-slate-200 pb-3">
            <Icon size={ICON_SIZE} className="text-slate-400" />
            <h2 className="text-xs font-bold tracking-[0.2em] text-slate-900 uppercase">
                {label}
            </h2>
        </div>
    );
}

/** Badge tag for experience type */
function TypeBadge({ label }: { readonly label: string }) {
    const colorMap: Record<string, string> = {
        Startup: "bg-amber-50 text-amber-700 border-amber-200",
        Research: "bg-purple-50 text-purple-700 border-purple-200",
        Corporate: "bg-slate-50 text-slate-700 border-slate-200",
    };
    const colors = colorMap[label] ?? "bg-slate-50 text-slate-600 border-slate-200";

    return (
        <span className={`px-2 py-0.5 text-[10px] font-mono font-medium border rounded-[4px] ${colors}`}>
            {label}
        </span>
    );
}

/** Helper to render text with **bold** markdown support */
function renderHighlight(text: string) {
    const parts = text.split(/(\*\*.*?\*\*)/g);
    return parts.map((part, i) => {
        if (part.startsWith('**') && part.endsWith('**')) {
            return <strong key={i} className="font-semibold text-slate-900">{part.slice(2, -2)}</strong>;
        }
        return part;
    });
}

/** Single experience entry */
function ExperienceItem({ entry, lang }: { readonly entry: ExperienceEntry; readonly lang: Language }) {
    const highlights = localizedArray(entry.highlights, lang);

    return (
        <div className="group">
            {/* Header row: Company + Badges + Dates */}
            <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-3">
                    <h3 className="text-lg font-bold text-slate-900 tracking-tight">{entry.company}</h3>
                    {entry.badges?.map((badge, index) => (
                        <TypeBadge key={`${badge}-${index}`} label={badge} />
                    ))}
                </div>
                <span className="font-mono text-[10px] text-slate-400 whitespace-nowrap">
                    {entry.startDate} — {entry.endDate}
                </span>
            </div>

            {/* Role */}
            <p className="text-[14px] text-blue-700 font-medium mb-3 flex items-baseline gap-2">
                {localized(entry.position, lang)}
                {entry.location.trim() && <>
                    <span className="text-slate-300">•</span>
                    <span className="text-slate-500 font-normal text-xs">{entry.location}</span>
                </>}
            </p>

            {/* Highlights */}
            <ul className="space-y-2">
                {highlights.map((highlight, index) => (
                    <li key={index} className="flex gap-3 text-[14px] leading-relaxed text-slate-600">
                        <span className="text-slate-300 mt-[5px] text-[10px] shrink-0">●</span>
                        <span>{renderHighlight(highlight)}</span>
                    </li>
                ))}
            </ul>
        </div>
    );
}

interface MainContentProps {
    readonly data: ResumeData;
    readonly lang: Language;
}

export function MainContent({ data, lang }: MainContentProps) {
    return (
        <div className="flex flex-col">
            {/* ─── Summary ─────────────────────────────────────── */}
            {localized(data.basics.summary, lang).trim() && <section className="mb-12">
                <SectionTitle icon={FileText} label={lang === "es" ? "Resumen" : "Summary"} />
                <p className="text-[15px] leading-relaxed text-slate-600">
                    {localized(data.basics.summary, lang)}
                </p>
            </section>}

            {/* ─── Experience ──────────────────────────────────── */}
            {data.experience.length > 0 && <section className="mb-12">
                <SectionTitle icon={Briefcase} label={lang === "es" ? "Experiencia" : "Experience"} />
                <div className="flex flex-col gap-10">
                    {data.experience.map((entry, index) => (
                        <ExperienceItem
                            key={`${entry.company}-${entry.startDate}-${index}`}
                            entry={entry}
                            lang={lang}
                        />
                    ))}
                </div>
            </section>}

            {/* ─── Publications ────────────────────────────────── */}
            {data.publications.length > 0 && <section>
                <SectionTitle icon={FileText} label={lang === "es" ? "Publicaciones" : "Publications"} />
                <div className="flex flex-col gap-4">
                    {data.publications.map((pub, index) => (
                        <div key={`${pub.title}-${index}`} className="flex items-start justify-between">
                            <p className="text-[14px] font-medium text-slate-900 group-hover:text-blue-700 transition-colors">
                                {pub.title}<span className="block text-xs font-normal text-slate-500 mt-1">{pub.publisher}</span>
                            </p>
                            <span className="font-mono text-[10px] text-slate-400 ml-4 whitespace-nowrap pt-1">
                                {pub.date}
                            </span>
                        </div>
                    ))}
                </div>
            </section>}
        </div>
    );
}
