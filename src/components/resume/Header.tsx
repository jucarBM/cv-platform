import { Mail, Phone, MapPin, Linkedin } from "lucide-react";
import type { Language, ResumeData } from "@/types/resume";
import { localized } from "@/lib/utils";
import { LanguageToggle } from "./LanguageToggle";

const ICON_SIZE = 16;

interface HeaderProps {
    readonly basics: ResumeData["basics"];
    readonly lang: Language;
    readonly onToggle: (lang: Language) => void;
}

export function Header({ basics, lang, onToggle }: HeaderProps) {
    return (
        <header className="col-span-full mb-2">
            {/* Top row: Name + Toggle */}
            <div className="flex items-start justify-between">
                <div>
                    <h1 className="text-[32px] font-bold tracking-tight text-slate-900 leading-tight">
                        {basics.name}
                    </h1>
                    <p className="text-lg text-blue-600 font-medium mt-1">
                        {localized(basics.label, lang)}
                    </p>
                </div>
                <LanguageToggle lang={lang} onToggle={onToggle} />
            </div>

            {/* Contact meta row */}
            <div className="flex flex-wrap items-center gap-x-5 gap-y-1 mt-4 font-mono text-sm text-slate-500">
                <a
                    href={`mailto:${basics.email}`}
                    className="flex items-center gap-1.5 hover:text-blue-600 transition-colors"
                >
                    <Mail size={ICON_SIZE} />
                    {basics.email}
                </a>
                <span className="flex items-center gap-1.5">
                    <Phone size={ICON_SIZE} />
                    {basics.phone}
                </span>
                <a
                    href={basics.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1.5 hover:text-blue-600 transition-colors"
                >
                    <Linkedin size={ICON_SIZE} />
                    {basics.url.replace("https://", "")}
                </a>
                <span className="flex items-center gap-1.5">
                    <MapPin size={ICON_SIZE} />
                    {basics.location}
                </span>
            </div>

            {/* Divider */}
            <div className="h-px bg-slate-200 mt-6" />
        </header>
    );
}
