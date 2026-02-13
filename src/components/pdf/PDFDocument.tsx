/* eslint-disable jsx-a11y/alt-text */
/* eslint-disable react/no-deprecated */
import {
    Document,
    Page,
    Text,
    View,
    StyleSheet,
    Font,
    Link,
} from "@react-pdf/renderer";
import type { Language, ResumeData } from "@/types/resume";
import { localized, localizedArray } from "@/lib/utils";

const styles = StyleSheet.create({
    page: {
        flexDirection: "column",
        backgroundColor: "#ffffff",
        padding: 30, // Reduced from 40
        fontFamily: "Helvetica",
        fontSize: 10,
        lineHeight: 1.5,
        color: "#0f172a",
    },
    // Typography
    h1: { fontSize: 24, fontWeight: "bold", marginBottom: 6, lineHeight: 1.2 }, // Reduced mb
    h2: {
        fontSize: 10,
        fontWeight: "bold",
        marginBottom: 6, // Reduced mb
        letterSpacing: 1.5,
        textTransform: "uppercase",
    },
    h3: { fontSize: 12, fontWeight: "bold" },
    text: { fontSize: 10, color: "#475569" },
    textSmall: { fontSize: 9, color: "#64748b" },
    mono: { fontFamily: "Courier", fontSize: 9 },
    link: { textDecoration: "none", color: "#0f172a" },

    // Layout
    row: { flexDirection: "row" },
    col: { flexDirection: "column" },
    header: { marginBottom: 16 }, // Reduced from 20
    divider: {
        borderBottomWidth: 1,
        borderBottomColor: "#e2e8f0",
        marginBottom: 8, // Reduced from 12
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
    section: { marginBottom: 12 }, // Reduced from 16
    sectionSidebar: { marginBottom: 16, borderBottomWidth: 1, borderBottomColor: "#f1f5f9", paddingBottom: 12 },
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

                {/* Contact Row */}
                <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", justifyContent: "flex-start", gap: 8 }}>

                    <Link src={`mailto:${data.basics.email}`} style={styles.link}>
                        <Text style={styles.mono}>{data.basics.email}</Text>
                    </Link>
                    <ContactSeparator />

                    <Text style={styles.mono}>{data.basics.phone}</Text>
                    <ContactSeparator />

                    <Link src={data.basics.url} style={styles.link}>
                        <Text style={styles.mono}>{data.basics.url.replace("https://", "")}</Text>
                    </Link>
                    <ContactSeparator />

                    <Text style={styles.mono}>{data.basics.location}</Text>
                </View>
            </View>

            <View style={styles.divider} />

            {/* ─── Two-Column Layout ─────────────────────────────── */}
            <View style={styles.main}>

                {/* Left Column (Sidebar) */}
                <View style={styles.sidebar}>

                    {/* Skills */}
                    <View style={styles.sectionSidebar}>
                        <Text style={styles.h2}>Technical Skills</Text>

                        {["languages", "frameworks", "cloud", "concepts"].map((key) => {
                            const labelMap: Record<string, string> = {
                                languages: "Languages",
                                frameworks: "Frameworks",
                                cloud: "Cloud & Infrastructure",
                                concepts: "Concepts & Specialties"
                            };
                            // eslint-disable-next-line @typescript-eslint/no-explicit-any
                            const skills = (data.skills as any)[key] as string[];

                            if (!skills || skills.length === 0) return null;

                            return (
                                <View key={key} style={{ marginBottom: 12 }} wrap={false}>
                                    <Text style={[styles.textSmall, { fontWeight: "bold", marginBottom: 4, fontSize: 9, letterSpacing: 0.5 }]}>
                                        {labelMap[key].toUpperCase()}
                                    </Text>
                                    <View style={[styles.row, { flexWrap: "wrap" }]}>
                                        {skills.map((s) => (
                                            <View key={s} style={styles.badge}>
                                                <Text style={styles.badgeText}>{s}</Text>
                                            </View>
                                        ))}
                                    </View>
                                </View>
                            );
                        })}
                    </View>

                    {/* Languages */}
                    <View style={styles.sectionSidebar} wrap={false}>
                        <Text style={styles.h2}>Languages</Text>
                        {data.spokenLanguages.map((l) => (
                            <View key={l.language} style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 4 }}>
                                <Text style={{ fontSize: 10, fontWeight: "medium" }}>{l.language}</Text>
                                <Text style={{ fontFamily: "Courier", fontSize: 8, color: "#64748b" }}>{l.fluency}</Text>
                            </View>
                        ))}
                    </View>

                    {/* Certifications */}
                    {data.certifications.length > 0 && (
                        <View style={styles.sectionSidebar}>
                            <Text style={styles.h2}>Certifications</Text>
                            {data.certifications.map((cert) => (
                                <View key={cert.name} style={{ marginBottom: 8 }} wrap={false}>
                                    <Text style={{ fontSize: 9, fontWeight: "bold", marginBottom: 2 }}>{cert.name}</Text>
                                    <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                                        {cert.issuer && <Text style={{ fontSize: 8, color: "#64748b" }}>{cert.issuer}</Text>}
                                        {cert.date && <Text style={{ fontFamily: "Courier", fontSize: 8, color: "#94a3b8" }}>{cert.date}</Text>}
                                    </View>
                                </View>
                            ))}
                        </View>
                    )}

                    {/* Honors & Awards */}
                    {data.honors.length > 0 && (
                        <View style={styles.sectionSidebar}>
                            <Text style={styles.h2}>Honors & Awards</Text>
                            {data.honors.map((honor) => (
                                <View key={honor.title} style={{ marginBottom: 8 }} wrap={false}>
                                    <Text style={{ fontSize: 9, fontWeight: "bold", marginBottom: 2 }}>{honor.title}</Text>
                                    {honor.context && <Text style={{ fontSize: 8, color: "#64748b", fontFamily: "Courier" }}>{honor.context}</Text>}
                                </View>
                            ))}
                        </View>
                    )}

                    {/* Education */}
                    <View style={styles.sectionSidebar}>
                        <Text style={styles.h2}>Education</Text>
                        {data.education.map((edu) => (
                            <View key={edu.institution} style={{ marginBottom: 12 }} wrap={false}>
                                <Text style={{ fontSize: 10, fontWeight: "bold" }}>{localized(edu.area, lang)}</Text>
                                <Text style={{ fontSize: 9, color: "#64748b", marginTop: 2 }}>{edu.studyType} • {edu.institution}</Text>
                                <Text style={{ fontFamily: "Courier", fontSize: 8, color: "#94a3b8", marginTop: 2 }}>{edu.date}</Text>
                            </View>
                        ))}
                    </View>

                </View>

                {/* Right Column (Content) */}
                <View style={styles.content}>

                    {/* Summary */}
                    <View style={styles.section} wrap={false}>
                        <Text style={styles.h2}>Summary</Text>
                        <View style={styles.divider} />
                        <Text style={{ fontSize: 10, lineHeight: 1.6, color: "#475569" }}>{localized(data.basics.summary, lang)}</Text>
                    </View>

                    {/* Experience */}
                    <View style={styles.section}>
                        <Text style={styles.h2}>Experience</Text>
                        <View style={styles.divider} />
                        {data.experience.map((exp) => (
                            <View key={exp.company} style={{ marginBottom: 12 }} wrap={false}>

                                {/* Row 1: Company Name */}
                                <Text style={[styles.h3, { marginBottom: 3 }]}>{exp.company}</Text>

                                {/* Row 2: Badges (Left) + Date (Right) */}
                                <View style={[styles.row, { alignItems: "center", justifyContent: "space-between", marginBottom: 6 }]}>
                                    <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center" }}>
                                        {exp.badges && exp.badges.map(b => (
                                            <View key={b} style={getBadgeStyle(b)}>
                                                <Text style={getBadgeTextStyle(b)}>{b}</Text>
                                            </View>
                                        ))}
                                    </View>
                                    <Text style={{ fontFamily: "Courier", fontSize: 8, color: "#94a3b8", flexShrink: 0 }}>
                                        {exp.startDate} - {exp.endDate}
                                    </Text>
                                </View>

                                <Text style={{ fontSize: 11, color: "#1d4ed8", fontWeight: "medium", marginBottom: 4 }}>
                                    {localized(exp.position, lang)} · {exp.location}
                                </Text>
                                {localizedArray(exp.highlights, lang).map((h, i) => (
                                    <View key={i} style={[styles.row, { marginBottom: 3 }]}>
                                        <Text style={{ width: 10, fontSize: 10, lineHeight: 1.6, color: "#cbd5e1" }}>•</Text>
                                        <Text style={{ flex: 1, fontSize: 10, color: "#334155", lineHeight: 1.6 }}>
                                            {renderPdfHighlight(h)}
                                        </Text>
                                    </View>
                                ))}
                            </View>
                        ))}
                    </View>

                    {/* Publications */}
                    <View style={styles.section} wrap={false}>
                        <Text style={styles.h2}>Publications</Text>
                        <View style={styles.divider} />
                        {data.publications.map((pub) => (
                            <View key={pub.title} style={[styles.row, { justifyContent: "space-between", marginBottom: 6 }]}>
                                <Text style={{ fontSize: 10, fontWeight: "medium", color: "#0f172a" }}>{pub.title}</Text>
                                <Text style={{ fontFamily: "Courier", fontSize: 9, color: "#94a3b8" }}>{pub.date}</Text>
                            </View>
                        ))}
                    </View>

                </View>
            </View>
        </Page>
    </Document>
);
