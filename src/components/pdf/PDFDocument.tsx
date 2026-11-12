import { Fragment } from "react";
import {
    Document,
    Page,
    Text,
    View,
    StyleSheet,
    Link,
} from "@react-pdf/renderer";
import type { Language, ResumeData } from "@/types/resume";
import { safeURL } from "@/lib/workspace";
import { localized, localizedArray } from "@/lib/utils";

const styles = StyleSheet.create({
    page: {
        flexDirection: "column",
        backgroundColor: "#ffffff",
        paddingTop: 24,
        paddingBottom: 24,
        paddingLeft: 24,
        paddingRight: 24,
        fontFamily: "Helvetica",
        fontSize: 9.5,
        lineHeight: 1.5,
        color: "#0f172a",
    },
    // Typography
    h1: { fontSize: 24, fontWeight: "bold", marginBottom: 6, lineHeight: 1.2 },
    h2: {
        fontSize: 10,
        fontWeight: "bold",
        marginBottom: 6,
        letterSpacing: 1.5,
        textTransform: "uppercase",
    },
    h3: { fontSize: 12, fontWeight: "bold" },
    text: { fontSize: 9.5, color: "#475569" },
    textSmall: { fontSize: 9, color: "#64748b" },
    mono: { fontFamily: "Courier", fontSize: 9 },
    link: { textDecoration: "none", color: "#0f172a" },

    // Layout
    row: { flexDirection: "row" },
    col: { flexDirection: "column" },
    header: { marginBottom: 12 },
    divider: {
        borderBottomWidth: 1,
        borderBottomColor: "#e2e8f0",
        marginBottom: 8,
    },
    main: { flexDirection: "row" },
    sidebar: {
        width: "30%",
        paddingRight: 15,
    },
    content: {
        flex: 1,
        paddingLeft: 20,
    },

    // Badges (Skills)
    badge: {
        padding: "2 4",
        backgroundColor: "#f8fafc",
        borderWidth: 0.5,
        borderColor: "#e2e8f0",
        borderRadius: 2,
        maxWidth: "100%",
        marginRight: 4,
        marginBottom: 4,
    },
    badgeText: { fontSize: 8, fontFamily: "Courier", color: "#334155" },

    // Experience Badges
    expBadge: {
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: 4,
        borderWidth: 0.5,
        alignItems: "center",
        justifyContent: "center",
        flexDirection: "row",
        marginRight: 6,
    },
    expBadgeText: { fontSize: 8, fontFamily: "Courier", fontWeight: "bold", lineHeight: 1 },

    // Badge Variants
    badgeStartup: { backgroundColor: "#fffbeb", borderColor: "#fde68a" },
    textStartup: { color: "#b45309" },

    badgeResearch: { backgroundColor: "#faf5ff", borderColor: "#e9d5ff" },
    textResearch: { color: "#7e22ce" },

    badgeCorporate: { backgroundColor: "#f8fafc", borderColor: "#e2e8f0" },
    textCorporate: { color: "#334155" },

    badgeDefault: { backgroundColor: "#f8fafc", borderColor: "#e2e8f0" },
    textDefault: { color: "#475569" },

    // Sections
    section: { marginBottom: 10 },
    sectionSidebar: { marginBottom: 12, borderBottomWidth: 1, borderBottomColor: "#f1f5f9", paddingBottom: 10 },
    sectionFull: { marginBottom: 10 },
});

// Helper to get badge style
const getBadgeStyle = (type: string) => {
    switch (type) {
        case "Startup": return [styles.expBadge, styles.badgeStartup];
        case "Research": return [styles.expBadge, styles.badgeResearch];
        case "Corporate": return [styles.expBadge, styles.badgeCorporate];
        default: return [styles.expBadge, styles.badgeDefault];
    }
};

const getBadgeTextStyle = (type: string) => {
    switch (type) {
        case "Startup": return [styles.expBadgeText, styles.textStartup];
        case "Research": return [styles.expBadgeText, styles.textResearch];
        case "Corporate": return [styles.expBadgeText, styles.textCorporate];
        default: return [styles.expBadgeText, styles.textDefault];
    }
};

// Helper to parse **bold** text for PDF
const renderPdfHighlight = (text: string) => {
    const parts = text.split(/(\*\*.*?\*\*)/g);
    return parts.map((part, i) => {
        if (part.startsWith('**') && part.endsWith('**')) {
            return (
                <Text key={i} style={{ fontWeight: 'bold', color: '#0f172a' }}>
                    {part.slice(2, -2)}
                </Text>
            );
        }
        return <Text key={i}>{part}</Text>;
    });
};

const ContactSeparator = () => (
    <Text style={{ marginHorizontal: 6, color: "#cbd5e1", fontSize: 10 }}>|</Text>
);

function skillsCanSplit(skills: ResumeData["skills"]): boolean {
    const items = Object.values(skills).flat();
    return items.length > 20 || items.join(" ").length > 500 || items.join("\n").split("\n").length > 20;
}

/** Omit empty contact fields before adding visual separators. */
function PDFContacts({ basics }: { basics: ResumeData["basics"] }) {
    const contacts = [
        { text: basics.email, href: basics.email ? `mailto:${basics.email}` : undefined },
        { text: basics.phone, href: undefined },
        { text: basics.url.replace(/^https?:\/\//, ""), href: safeURL(basics.url) },
        { text: basics.location, href: undefined },
        ...basics.profiles.map(profile => ({
            text: [profile.network, profile.username].filter(value => value.trim()).join(": ") || profile.url,
            href: safeURL(profile.url),
        })),
    ].filter(contact => contact.text.trim());
    return <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 8 }}>
        {contacts.map((contact, index) => <Fragment key={index}>
            {index > 0 && <ContactSeparator />}
            {contact.href ? <Link src={contact.href} style={[styles.link, { maxWidth: "100%" }]}><Text style={styles.mono}>{contact.text}</Text></Link>
                : <Text style={[styles.mono, { maxWidth: "100%" }]}>{contact.text}</Text>}
        </Fragment>)}
    </View>;
}

function PDFHighlight({ text }: { text: string }) {
    return <View style={[styles.row, { marginBottom: 2 }]}>
        <Text style={{ width: 10, fontSize: 9.5, lineHeight: 1.5, color: "#cbd5e1" }}>•</Text>
        <Text style={{ flex: 1, fontSize: 9.5, color: "#334155", lineHeight: 1.5 }}>{renderPdfHighlight(text)}</Text>
    </View>;
}

interface PDFDocumentProps {
    data: ResumeData;
    lang: Language;
}

export const PDFDocument = ({ data, lang }: PDFDocumentProps) => (
    <Document>
        <Page size="A4" style={styles.page}>

            {/* ─── Header ────────────────────────────────────────── */}
            <View style={styles.header}>
                <Text style={styles.h1}>{data.basics.name}</Text>
                <Text style={[styles.text, { color: "#1d4ed8", fontSize: 11, fontWeight: "medium", marginBottom: 6 }]}>
                    {localized(data.basics.label, lang)}
                </Text>

                <PDFContacts basics={data.basics} />
            </View>

            <View style={styles.divider} />

            {/* ─── Summary (full width) ──────────────────────────── */}
            {localized(data.basics.summary, lang).trim() && <View style={styles.section}>
                <Text style={styles.h2} minPresenceAhead={20}>{lang === "es" ? "Resumen" : "Summary"}</Text>
                <View style={styles.divider} />
                <Text style={{ fontSize: 9.5, lineHeight: 1.6, color: "#475569" }}>{localized(data.basics.summary, lang)}</Text>
            </View>}

            {/* ─── Experience (full width) ───────────────────────── */}
            {data.experience.length > 0 && <View style={styles.section}>
                <Text style={styles.h2} minPresenceAhead={80}>{lang === "es" ? "Experiencia" : "Experience"}</Text>
                <View style={styles.divider} />
                {data.experience.map((exp, index) => {
                    const highlights = localizedArray(exp.highlights, lang);
                    const header = [exp.company, localized(exp.position, lang), exp.location, exp.startDate, exp.endDate, ...(exp.badges ?? [])].join(" ");
                    const firstHighlight = highlights[0] ?? "";
                    const keepFirst = header.length <= 400 && header.split("\n").length <= 8 && firstHighlight.length <= 600 && firstHighlight.split("\n").length <= 6;
                    return <View key={`${exp.company}-${index}`} style={{ marginBottom: 8 }}>
                        {/* A bounded header and its first short bullet move as one unit.
                            Oversized user-entered content remains freely splittable. */}
                        <View wrap={!keepFirst}>
                        <Text style={[styles.h3, { marginBottom: 3 }]}>{exp.company}</Text>
                        <View style={[styles.row, { alignItems: "center", justifyContent: "space-between", marginBottom: 4 }]}>
                            <View style={{ flex: 1, flexDirection: "row", flexWrap: "wrap", alignItems: "center" }}>
                                {exp.badges && exp.badges.map((b, index) => (
                                    <View key={`${b}-${index}`} style={getBadgeStyle(b)}>
                                        <Text style={getBadgeTextStyle(b)}>{b}</Text>
                                    </View>
                                ))}
                            </View>
                            <Text style={{ fontFamily: "Courier", fontSize: 8, color: "#94a3b8", flexShrink: 0, marginLeft: 8 }}>
                                {exp.startDate} — {exp.endDate}
                            </Text>
                        </View>
                        <Text style={{ fontSize: 10, color: "#1d4ed8", fontWeight: "medium", marginBottom: 4 }}>
                            {localized(exp.position, lang)}{exp.location.trim() ? ` · ${exp.location}` : ""}
                        </Text>
                        {keepFirst && highlights.length > 0 && <PDFHighlight text={firstHighlight} />}
                        </View>
                        {highlights.slice(keepFirst ? 1 : 0).map((highlight, i) => <PDFHighlight key={i} text={highlight} />)}
                    </View>;
                })}
            </View>}

            {/* ─── Two-Column: Skills | Credentials ─────────────── */}
            <View style={[styles.main, { marginTop: 8 }]}>

                {/* Left: Skills + Languages */}
                <View style={styles.sidebar}>
                    {data.spokenLanguages.length > 0 && <View style={{ marginBottom: 12 }}>
                        <Text style={styles.h2} minPresenceAhead={20}>{lang === "es" ? "Idiomas" : "Languages"}</Text>
                        {data.spokenLanguages.map((l, index) => (
                            <View key={`${l.language}-${index}`} style={{ marginBottom: 6 }}>
                                <Text style={{ fontSize: 10, fontWeight: "medium" }}>{l.language}</Text>
                                <Text style={{ fontFamily: "Courier", fontSize: 8, color: "#64748b", marginTop: 2 }}>{l.fluency}</Text>
                            </View>
                        ))}
                    </View>}

                    {Object.values(data.skills).some((items) => items.length > 0) && <View style={styles.sectionSidebar} wrap={skillsCanSplit(data.skills)}>
                        <Text style={styles.h2} minPresenceAhead={20}>{lang === "es" ? "Habilidades" : "Technical Skills"}</Text>
                        {["languages", "frameworks", "cloud", "concepts"].map((key) => {
                            const labelMap: Record<string, string> = {
                                languages: lang === "es" ? "Lenguajes" : "Languages",
                                frameworks: "Frameworks",
                                cloud: lang === "es" ? "Cloud e infraestructura" : "Cloud & Infrastructure",
                                concepts: lang === "es" ? "Especialidades" : "Concepts & Specialties"
                            };
                            // eslint-disable-next-line @typescript-eslint/no-explicit-any
                            const skills = (data.skills as any)[key] as string[];
                            if (!skills || skills.length === 0) return null;
                            return (
                                <View key={key} style={{ marginBottom: 8 }} wrap={skills.length > 20 || skills.join(" ").length > 500 || skills.join(" ").split("\n").length > 20}>
                                    <Text minPresenceAhead={24} style={[styles.textSmall, { fontWeight: "bold", marginBottom: 4, fontSize: 9, letterSpacing: 0.5 }]}>
                                        {labelMap[key].toUpperCase()}
                                    </Text>
                                    <View style={[styles.row, { flexWrap: "wrap" }]}>
                                        {skills.map((s, index) => (
                                            <View key={`${s}-${index}`} style={styles.badge}>
                                                <Text style={styles.badgeText}>{s}</Text>
                                            </View>
                                        ))}
                                    </View>
                                </View>
                            );
                        })}
                    </View>}

                </View>

                {/* Right: Education + Certifications + Publications + Honors */}
                <View style={styles.content}>

                    {/* Education */}
                    {data.education.length > 0 && <View style={[styles.sectionFull, { marginBottom: 7 }]}>
                        <Text style={styles.h2} minPresenceAhead={20}>{lang === "es" ? "Educación" : "Education"}</Text>
                        <View style={styles.divider} />
                        {data.education.map((edu, index) => (
                            <View key={`${edu.institution}-${index}`} style={{ marginBottom: 5 }}>
                                <Text style={{ fontSize: 9.5, fontWeight: "bold", lineHeight: 1.3 }}>{localized(edu.area, lang)}</Text>
                                <Text style={{ fontSize: 8.5, color: "#64748b", marginTop: 1 }}>{edu.studyType} • {edu.institution}</Text>
                                <Text style={{ fontFamily: "Courier", fontSize: 8, color: "#94a3b8", marginTop: 1 }}>{edu.date}</Text>
                            </View>
                        ))}
                    </View>}

                    {/* Certifications */}
                    {data.certifications.length > 0 && (
                        <View style={[styles.sectionFull, { marginBottom: 7 }]}>
                            <Text style={styles.h2} minPresenceAhead={20}>{lang === "es" ? "Certificaciones" : "Certifications"}</Text>
                            <View style={styles.divider} />
                            {data.certifications.map((cert, index) => (
                                <View key={`${cert.name}-${index}`} style={{ marginBottom: 4 }}>
                                    <Text style={{ fontSize: 8.5, fontWeight: "bold", lineHeight: 1.3 }}>{cert.name}</Text>
                                    <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                                        {cert.issuer && <Text style={{ fontSize: 8, color: "#64748b" }}>{cert.issuer}</Text>}
                                        {cert.date && <Text style={{ fontFamily: "Courier", fontSize: 7.5, color: "#94a3b8" }}>{cert.date}</Text>}
                                    </View>
                                </View>
                            ))}
                        </View>
                    )}

                    {/* Publications */}
                    {data.publications.length > 0 && <View style={[styles.sectionFull, { marginBottom: 7 }]}>
                        <Text style={styles.h2} minPresenceAhead={20}>{lang === "es" ? "Publicaciones" : "Publications"}</Text>
                        <View style={styles.divider} />
                        {data.publications.map((pub, index) => (
                            <View key={`${pub.title}-${index}`} style={{ marginBottom: 4 }}>
                                <Text style={{ fontSize: 8.5, fontWeight: "medium", color: "#0f172a", lineHeight: 1.3 }}>{pub.title}</Text>
                                <Text style={{ fontFamily: "Courier", fontSize: 7.5, color: "#94a3b8" }}>{pub.publisher} · {pub.date}</Text>
                            </View>
                        ))}
                    </View>}

                    {/* Honors & Awards */}
                    {data.honors.length > 0 && (
                        <View style={styles.sectionFull}>
                            <Text style={styles.h2} minPresenceAhead={20}>{lang === "es" ? "Reconocimientos" : "Honors & Awards"}</Text>
                            <View style={styles.divider} />
                            {data.honors.map((honor, index) => (
                                <View key={`${honor.title}-${index}`} style={{ marginBottom: 4 }}>
                                    <Text style={{ fontSize: 8.5, fontWeight: "bold", lineHeight: 1.3 }}>{honor.title}</Text>
                                    {honor.context && <Text style={{ fontSize: 7.5, color: "#64748b", fontFamily: "Courier" }}>{honor.context}</Text>}
                                </View>
                            ))}
                        </View>
                    )}

                </View>
            </View>

        </Page>
    </Document>
);
