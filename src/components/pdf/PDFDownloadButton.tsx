"use client";

import { useMemo, useSyncExternalStore } from "react";
import { PDFDownloadLink } from "@react-pdf/renderer";
import { Download, Loader2 } from "lucide-react";
import { PDFDocument } from "./PDFDocument";
import type { Language, ResumeData } from "@/types/resume";

interface PDFDownloadButtonProps {
    data: ResumeData;
    lang: Language;
    templateId: string;
}

export function PDFDownloadButton({ data, lang }: PDFDownloadButtonProps) {
    const isClient = useSyncExternalStore(
        () => () => undefined,
        () => true,
        () => false,
    );

    const document = useMemo(() => <PDFDocument data={data} lang={lang} />, [data, lang]);

    const fileName = `CV_${(data.basics.name || "Resume").replace(/[^\p{L}\p{N}_-]/gu, "_")}_${lang.toUpperCase()}.pdf`;

    if (!isClient) {
        return (
            <button disabled className="flex items-center justify-center gap-2 w-full bg-slate-100 text-slate-400 font-semibold text-sm py-3 rounded-sm cursor-not-allowed">
                <Loader2 className="animate-spin" size={16} />
                {lang === "es" ? "Preparando PDF…" : "Preparing PDF…"}
            </button>
        );
    }

    return (
        <PDFDownloadLink
            document={document}
            fileName={fileName}
            className="flex items-center justify-center gap-2 w-full bg-slate-900 text-white font-semibold text-sm py-3 rounded-sm hover:bg-slate-800 transition-colors"
        >
            {({ loading, error }) =>
                error ? (
                    <span role="alert">{lang === "es" ? "No se pudo generar el PDF. Cierra y vuelve a intentar." : "Could not generate PDF. Close and try again."}</span>
                ) : loading ? (
                    <>
                        <Loader2 className="animate-spin" size={16} />
                        {lang === "es" ? "Generando PDF…" : "Generating PDF…"}
                    </>
                ) : (
                    <>
                        <Download size={16} />
                        {lang === "es" ? "Descargar PDF" : "Download PDF"}
                    </>
                )
            }
        </PDFDownloadLink>
    );
}
