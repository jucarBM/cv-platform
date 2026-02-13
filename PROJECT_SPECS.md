# Project Blueprint: cv-platform

## 1. Project Overview
**Name:** `cv-platform`
**Goal:** Build a high-performance, single-source-of-truth Resume Engine.
**Core Function:** Render a professional profile from a JSON file into two formats simultaneously:
1.  **Web View:** Interactive, responsive, and easy to review.
2.  **PDF Document:** A generated (not printed) PDF using `@react-pdf/renderer`, optimized for ATS systems and "Senior Applied Scientist" roles.

## 2. Tech Stack
* **Framework:** Next.js 15 (App Router)
* **Language:** TypeScript (Strict Mode)
* **Styling:** Tailwind CSS
* **PDF Generation:** `@react-pdf/renderer`
* **Icons:** `lucide-react`
* **Fonts:** `Inter` (UI), `JetBrains Mono` (Technical details)

## 3. Directory Structure
```text
src/
├── app/
│   ├── page.tsx        # Main UI (Split view: Web vs Actions)
│   └── layout.tsx      # Global font/style config
├── components/
│   ├── resume/         # Web components
│   │   ├── Header.tsx
│   │   ├── Experience.tsx
│   │   ├── Skills.tsx
│   │   └── Education.tsx
│   └── pdf/            # PDF specific components
│       └── PDFDocument.tsx
├── data/
│   └── resume.json     # The Single Source of Truth
├── types/
│   └── resume.ts       # TypeScript Interfaces
└── lib/
    └── utils.ts        # Helper functions
```

## 4. Data Schema (src/types/resume.ts)
```typescript
export interface LocalizedString {
  es: string;
  en: string;
}

export interface ResumeData {
  basics: {
    name: string;
    label: LocalizedString;
    email: string;
    phone: string;
    url: string;
    location: string;
    summary: LocalizedString;
  };
  skills: {
    languages: string[];
    frameworks: string[];
    cloud: string[];
    concepts: string[];
  };
  experience: Array<{
    company: string;
    position: LocalizedString;
    startDate: string;
    endDate: string;
    location: string;
    highlights: {
      es: string[];
      en: string[];
    };
  }>;
  education: Array<{
    institution: string;
    area: LocalizedString;
    studyType: string;
    date: string;
  }>;
  publications: Array<{
    title: string;
    publisher: string;
    date: string;
  }>;
}
```

## 5. Master Data (src/data/resume.json)
Populated with real data from Juan Carlos Barbaran, tailored for "Senior Applied Scientist" roles.

```json
{
  "basics": {
    "name": "Juan Carlos Barbaran Meza",
    "label": {
      "es": "Senior Machine Learning Engineer | AI Architect",
      "en": "Senior Applied Scientist | ML Engineer"
    },
    "email": "juanc.barbaran@gmail.com",
    "phone": "+51 936 085 274",
    "url": "[linkedin.com/in/jbarbaranm](https://linkedin.com/in/jbarbaranm)",
    "location": "Lima, Peru (Remote Ready)",
    "summary": {
      "es": "Ingeniero Senior de ML con más de 6 años liderando arquitecturas de IA escalables en banca y minería.",
      "en": "Senior Applied Scientist and ML Engineer with 6+ years of experience transforming complex data into business value. Expert in deploying scalable AI Agents, Computer Vision systems, and Causal Inference models in banking and heavy industry sectors. Proven track record of bridging the gap between research (Harvard/Georgia Tech) and production engineering."
    }
  },
  "skills": {
    "languages": ["Python (Pandas, NumPy)", "SQL", "C++"],
    "frameworks": ["PyTorch", "TensorFlow", "Scikit-Learn", "FastAPI"],
    "cloud": ["Azure AI", "GCP (Vertex AI)", "AWS"],
    "concepts": ["Causal Inference", "LTV Modeling", "Computer Vision (YOLO)", "Clean Architecture", "GenAI (RAG)"]
  },
  "experience": [
    {
      "company": "Banco de Crédito BCP",
      "position": { "es": "Senior Machine Learning Engineer", "en": "Senior Machine Learning Engineer" },
      "startDate": "Nov 2025",
      "endDate": "Present",
      "location": "Lima, Peru",
      "highlights": {
        "en": [
          "Architecting scalable AI Agents using Clean Architecture principles to automate complex banking operations.",
          "Leading the technical strategy for high-availability ML systems, ensuring robust CI/CD pipelines on Azure.",
          "Mentoring junior engineers on software design patterns and production-grade Python development."
        ],
        "es": ["Arquitectura de Agentes de IA escalables...", "Liderazgo técnico en sistemas de ML de alta disponibilidad..."]
      }
    },
    {
      "company": "NTT DATA Europe & Latam",
      "position": { "es": "Lead AI Engineer", "en": "Lead AI Engineer" },
      "startDate": "Feb 2025",
      "endDate": "Nov 2025",
      "location": "Lima, Peru",
      "highlights": {
        "en": [
          "Spearheaded Generative AI (RAG) initiatives for financial services, optimizing knowledge retrieval efficiency.",
          "Managed the full ML lifecycle (end-to-end), from data ingestion design to model monitoring in production."
        ],
        "es": ["Lideré iniciativas de IA Generativa...", "Gestión del ciclo de vida completo de ML..."]
      }
    },
    {
      "company": "Ferreyros S.A.",
      "position": { "es": "Machine Learning Engineer II", "en": "Machine Learning Engineer II" },
      "startDate": "Aug 2022",
      "endDate": "Mar 2025",
      "location": "Lima, Peru",
      "highlights": {
        "en": [
          "Developed real-time Computer Vision algorithms (YOLO) for mining trucks on GCP, significantly reducing maintenance costs.",
          "Designed fault detection systems analyzing telemetry data from heavy machinery to predict failures (Predictive Maintenance).",
          "Optimized video processing pipelines for low-latency inference in edge scenarios."
        ],
        "es": ["Desarrollo de algoritmos de Visión Computacional...", "Diseño de sistemas de detección de fallas..."]
      }
    },
    {
      "company": "Harvard John A. Paulson School of Engineering",
      "position": { "es": "Research Assistant", "en": "Research Assistant (Computer Vision)" },
      "startDate": "Aug 2018",
      "endDate": "Jul 2019",
      "location": "Cambridge, MA (Remote Collab)",
      "highlights": {
        "en": [
          "Collaborated on novel Deep Learning algorithms for multispectral image reconstruction.",
          "Contributed to research resulting in publications on nanowire sensor technology."
        ],
        "es": ["Colaboración en algoritmos de Deep Learning...", "Contribución a investigaciones publicadas..."]
      }
    }
  ],
  "education": [
    {
      "institution": "Pontificia Universidad Católica de Chile",
      "area": { "es": "Ciencia de Datos", "en": "Data Science" },
      "studyType": "Master's Degree",
      "date": "2024 - 2026"
    },
    {
      "institution": "UTEC - Universidad de Ingeniería y Tecnología",
      "area": { "es": "Ingeniería Electrónica", "en": "Electronic Engineering" },
      "studyType": "Bachelor of Engineering",
      "date": "2014 - 2019"
    }
  ],
  "publications": [
    {
      "title": "Color Estimation Using Nanowires Sensors",
      "publisher": "Research Publication",
      "date": "2019"
    },
    {
      "title": "High-Dynamic-Range Imaging Using Nanowires",
      "publisher": "Research Publication",
      "date": "2019"
    }
  ]
}
```

## 6. Design System Guidelines
Aesthetic: "Academic Minimalist". Clean, white background, high contrast text. No shadows, no gradients.

Web Styles (Tailwind):

Body: bg-white text-slate-900 font-sans antialiased

Headers: font-bold tracking-tight text-slate-900

Subheaders (Roles): font-medium text-blue-700 (Accent)

Meta (Dates/Location): text-sm text-slate-500 font-mono

Skills Badges: px-2 py-1 bg-slate-100 text-slate-700 text-xs font-mono border border-slate-200 rounded-sm

Layout: * Left Column (30%): Skills, Contact, Education.

Right Column (70%): Summary, Experience, Projects.

PDF Styles (StyleSheet.create):

Replicate the layout above but using standard PDF fonts (Helvetica).

Important: Ensure margins are set to 30pt min.

Links: Must be clickable (textDecoration: 'none', color: '#2563eb').

## 7. Implementation Logic
State Management: Use a simple React State for language ('en' | 'es').

Toggle: A simple switch in the UI header to change the language state.

Download: A button <PDFDownloadLink> from @react-pdf/renderer that dynamically generates the file named JuanCarlosBarbaran_CV_[Lang].pdf.

Responsiveness: The Web view works on mobile, but the PDF is strictly A4 format.

Agent Instruction: Initialize the project using this blueprint. Start by setting up the data structure and the resume.json file, then scaffold the UI components.