import { Globe, Award, BookOpen, GraduationCap } from "lucide-react";
import type { Language, ResumeData } from "@/types/resume";
import { localized } from "@/lib/utils";
import { PDFDownloadButton } from "@/components/pdf/PDFDownloadButton";

const ICON_SIZE = 16;

interface SidebarProps {
    readonly data: ResumeData;
    readonly lang: Language;
}

/** Reusable section title */
function SectionTitle({ icon: Icon, label }: { readonly icon: React.ComponentType<{ size: number; className?: string }>; readonly label: string }) {
    return (
        <div className="flex items-center gap-2 mb-4">
            <Icon size={ICON_SIZE} className="text-slate-400" />
            <h2 className="text-[11px] font-bold tracking-[0.15em] text-slate-900 uppercase">
                {label}
            </h2>
        </div>
    );
}

/** Styled skill badge */
function Badge({ children }: { readonly children: string }) {
    return (
        <span className="bg-slate-50 border border-slate-200 text-slate-700 px-2 py-1 text-[11px] font-mono rounded-sm">
            {children}
        </span>
    );
}

/** Skills category */
function SkillCategory({ label, skills }: { readonly label: string; readonly skills: readonly string[] }) {
    if (!skills.length) return null;
    return (
        <div className="mb-4 last:mb-0">
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">{label}</p>
            <div className="flex flex-wrap gap-1.5">
                {skills.map((skill) => (
                    <Badge key={skill}>{skill}</Badge>
                ))}
            </div>
        </div>
    );
}

export function Sidebar({ data, lang }: SidebarProps) {
    const sectionClass = "border-b border-slate-100 pb-8 mb-8 last:border-0 last:mb-0 last:pb-0";

    return (
        <aside className="flex flex-col">
            {/* ─── Skills ──────────────────────────────────────── */}
            <section className={sectionClass}>
                <SectionTitle icon={BookOpen} label="Technical Skills" />
                <div className="flex flex-col gap-1">
                    <SkillCategory label="Languages" skills={data.skills.languages} />
                    <SkillCategory label="Frameworks" skills={data.skills.frameworks} />
                    <SkillCategory label="Cloud & Infrastructure" skills={data.skills.cloud} />
                    <SkillCategory label="Concepts & Specialties" skills={data.skills.concepts} />
                </div>
            </section>

            {/* ─── Spoken Languages ────────────────────────────── */}
            <section className={sectionClass}>
                <SectionTitle icon={Globe} label="Languages" />
                <ul className="space-y-2">
                    {data.spokenLanguages.map((entry) => (
                        <li key={entry.language} className="flex justify-between items-baseline text-sm">
                            <span className="text-slate-900 font-medium">{entry.language}</span>
                            <span className="font-mono text-[10px] text-slate-500 text-right">{entry.fluency}</span>
                        </li>
                    ))}
                </ul>
            </section>

            {/* ─── Certifications ──────────────────────────────── */}
            {data.certifications.length > 0 && (
                <section className={sectionClass}>
                    <SectionTitle icon={Award} label="Certifications" />
                    <ul className="space-y-4">
                        {data.certifications.map((cert) => (
                            <li key={cert.name}>
                                <div className="text-[13px] font-semibold text-slate-900 leading-snug mb-0.5">
                                    {cert.name}
                                </div>
                                <div className="flex justify-between items-baseline">
                                    {cert.issuer && (
                                        <span className="text-[11px] text-slate-500">{cert.issuer}</span>
                                    )}
                                    {cert.date && (
                                        <span className="font-mono text-[10px] text-slate-400 whitespace-nowrap ml-2">
                                            {cert.date}
                                        </span>
                                    )}
                                </div>
                            </li>
                        ))}
                    </ul>
                </section>
            )}

            {/* ─── Honors & Awards ─────────────────────────────── */}
            {data.honors.length > 0 && (
                <section className={sectionClass}>
                    <SectionTitle icon={Award} label="Honors & Awards" />
                    <ul className="space-y-3">
                        {data.honors.map((honor) => (
                            <li key={honor.title}>
                                <div className="text-[13px] text-slate-800 leading-snug mb-0.5">
                                    {honor.title}
                                </div>
                                {honor.context && (
                                    <div className="text-[11px] text-slate-500 font-mono">
                                        {honor.context}
                                    </div>
                                )}
                            </li>
                        ))}
                    </ul>
                </section>
            )}

            {/* ─── Education ───────────────────────────────────── */}
            <section className={sectionClass}>
                <SectionTitle icon={GraduationCap} label="Education" />
                <div className="flex flex-col gap-4">
                    {data.education.map((edu) => (
                        <div key={`${edu.institution}-${edu.date}`}>
                            <p className="text-[13px] font-bold text-slate-900 leading-tight">
                                {localized(edu.area, lang)}
                            </p>
                            <p className="text-[11px] text-slate-500 mt-1 mb-0.5">{edu.studyType} • {edu.institution}</p>
                            <p className="font-mono text-[10px] text-slate-400">{edu.date}</p>
                        </div>
                    ))}
                </div>
            </section>

            {/* ─── Download ────────────────────────────────────── */}
            <section className="mt-4">
                <PDFDownloadButton data={data} lang={lang} />
            </section>
        </aside>
    );
}
