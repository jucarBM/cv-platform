import type { Language, LocalizedString, LocalizedStringArray } from '@/types/resume';

/** Extract the correct language variant from a bilingual string */
export function localized(value: LocalizedString, lang: Language): string {
    return value[lang];
}

/** Extract the correct language variant from a bilingual string array */
export function localizedArray(value: LocalizedStringArray, lang: Language): readonly string[] {
    const arr = value[lang];
    return arr.length > 0 ? arr : value.en;
}
