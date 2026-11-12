import type { ResumeTemplate } from "@/data/resumes";

interface TemplateSelectorProps {
    readonly templates: readonly ResumeTemplate[];
    readonly selectedId: string;
    readonly onChange: (id: string) => void;
}

export function TemplateSelector({ templates, selectedId, onChange }: TemplateSelectorProps) {
    if (templates.length <= 1) return null;

    return (
        <select
            value={selectedId}
            onChange={e => onChange(e.target.value)}
            className="font-mono text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-sm px-2 py-1 hover:border-slate-400 focus:outline-none focus:border-blue-500 transition-colors cursor-pointer"
        >
            {templates.map(t => (
                <option key={t.id} value={t.id}>
                    {t.label}
                </option>
            ))}
        </select>
    );
}
