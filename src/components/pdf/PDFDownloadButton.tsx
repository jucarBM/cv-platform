"use client";

import { useEffect, useState } from "react";
import { PDFDownloadLink } from "@react-pdf/renderer";
import { Download, Loader2 } from "lucide-react";
import { PDFDocument } from "./PDFDocument";
import type { Language, ResumeData } from "@/types/resume";

interface PDFDownloadButtonProps {
    data: ResumeData;
    lang: Language;
}

export function PDFDownloadButton({ data, lang }: PDFDownloadButtonProps) {
    const [isClient, setIsClient] = useState(false);

    useEffect(() => {
        setIsClient(true);
    }, []);

    if (!isClient) {
        return (
            <button disabled className="flex items-center justify-center gap-2 w-full bg-slate-100 text-slate-400 font-semibold text-sm py-3 rounded-sm cursor-not-allowed">
                <Loader2 className="animate-spin" size={16} />
                Preparing PDF...
            </button>
        );
    }

    return (
        <PDFDownloadLink
            document={<PDFDocument data={data} lang={lang} />}
            fileName={`CV_JuanCarlosBarbaran_${lang.toUpperCase()}.pdf`}
            className="flex items-center justify-center gap-2 w-full bg-slate-900 text-white font-semibold text-sm py-3 rounded-sm hover:bg-slate-800 transition-colors"
        >
            {({ loading }) =>
                loading ? (
                    <>
                        <Loader2 className="animate-spin" size={16} />
                        Generated PDF...
                    </>
                ) : (
                    <>
                        <Download size={16} />
                        Download PDF
                    </>
                )
            }
        </PDFDownloadLink>
    );
}
