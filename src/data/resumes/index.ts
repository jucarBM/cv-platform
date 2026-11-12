import type { ResumeData } from "@/types/resume";
import { validateResume } from "@/lib/workspace";
import example from "./example.json";

export interface ResumeTemplate {
  readonly id: string;
  readonly label: string;
  readonly data: ResumeData;
}

/** Only fictional content belongs in the distributable template registry. */
export const templates: readonly ResumeTemplate[] = [
  { id: "example", label: "Ejemplo ficticio / Fictional example", data: validateResume(example) },
];
export const defaultTemplate: ResumeTemplate = templates[0];
