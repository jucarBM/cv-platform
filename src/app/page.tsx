"use client";

import { useState } from "react";
import type { Language, ResumeData } from "@/types/resume";
import resumeData from "@/data/resume.json";
import { Header } from "@/components/resume/Header";
import { Sidebar } from "@/components/resume/Sidebar";
import { MainContent } from "@/components/resume/MainContent";

const data: ResumeData = resumeData;

export default function Home() {
  const [lang, setLang] = useState<Language>("en");

  return (
    <div className="mx-auto max-w-[1440px] px-8 py-12">
      {/* Header — spans full width */}
      <Header basics={data.basics} lang={lang} onToggle={setLang} />

      {/* Two-column grid: 320px sidebar + fluid content */}
      <div className="grid grid-cols-1 md:grid-cols-[320px_1fr] gap-12 mt-8">
        <Sidebar data={data} lang={lang} />
        <MainContent data={data} lang={lang} />
      </div>
    </div>
  );
}
