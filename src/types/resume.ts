/** Bilingual string — every user-facing text supports EN/ES */
export interface LocalizedString {
    readonly es: string;
    readonly en: string;
}

/** Bilingual string array for bullet-point lists */
export interface LocalizedStringArray {
    readonly es: readonly string[];
    readonly en: readonly string[];
}

export type Language = 'en' | 'es';

/** Online profile link (GitHub, LinkedIn, etc.) */
export interface Profile {
    readonly network: string;
    readonly url: string;
    readonly username: string;
}

/** Language proficiency entry */
export interface LanguageProficiency {
    readonly language: string;
    readonly fluency: string;
}

/** Professional certification */
export interface Certification {
    readonly name: string;
    readonly issuer?: string;
    readonly date?: string;
}

/** Honor or award entry */
export interface Honor {
    readonly title: string;
    readonly context?: string;
}

/** Work experience entry */
export interface ExperienceEntry {
    readonly company: string;
    readonly position: LocalizedString;
    readonly startDate: string;
    readonly endDate: string;
    readonly location: string;
    readonly highlights: LocalizedStringArray;
    /** Optional visual tags: "Startup", "Research", "Corporate", etc. */
    readonly badges?: readonly string[];
}

/** Education entry */
export interface EducationEntry {
    readonly institution: string;
    readonly area: LocalizedString;
    readonly studyType: string;
    readonly date: string;
}

/** Research publication */
export interface PublicationEntry {
    readonly title: string;
    readonly publisher: string;
    readonly date: string;
}

/** Root schema — single source of truth for the entire CV */
export interface ResumeData {
    readonly basics: {
        readonly name: string;
        readonly label: LocalizedString;
        readonly email: string;
        readonly phone: string;
        readonly url: string;
        readonly location: string;
        readonly summary: LocalizedString;
        readonly profiles: readonly Profile[];
    };
    readonly skills: {
        readonly languages: readonly string[];
        readonly frameworks: readonly string[];
        readonly cloud: readonly string[];
        readonly concepts: readonly string[];
    };
    readonly spokenLanguages: readonly LanguageProficiency[];
    readonly certifications: readonly Certification[];
    readonly honors: readonly Honor[];
    readonly experience: readonly ExperienceEntry[];
    readonly education: readonly EducationEntry[];
    readonly publications: readonly PublicationEntry[];
}
