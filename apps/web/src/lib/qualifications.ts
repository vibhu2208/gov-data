export type QualificationBrowse = {
  slug: string;
  query: string;
  label: { en: string; hi: string };
  terms: string[];
};

export const QUALIFICATION_BROWSE: QualificationBrowse[] = [
  {
    slug: "10th",
    query: "10th",
    label: { en: "10th", hi: "10वीं" },
    terms: ["10th", "10th Pass", "Matric", "Class 10", "Secondary"],
  },
  {
    slug: "12th",
    query: "12th",
    label: { en: "12th", hi: "12वीं" },
    terms: ["12th", "12th Pass", "Intermediate", "Higher Secondary", "Class 12"],
  },
  {
    slug: "iti",
    query: "ITI",
    label: { en: "ITI", hi: "आईटीआई" },
    terms: ["ITI"],
  },
  {
    slug: "diploma",
    query: "Diploma",
    label: { en: "Diploma", hi: "डिप्लोमा" },
    terms: ["Diploma"],
  },
  {
    slug: "graduate",
    query: "Graduate",
    label: { en: "Graduate", hi: "स्नातक" },
    terms: ["Graduate", "Graduation", "Bachelor"],
  },
  {
    slug: "post-graduate",
    query: "Post Graduate",
    label: { en: "Post Graduate", hi: "स्नातकोत्तर" },
    terms: ["Post Graduate", "Postgraduate", "Master's", "Masters"],
  },
];

export function qualificationBySlug(slug: string): QualificationBrowse | null {
  const normalized = slug.trim().toLowerCase();
  return QUALIFICATION_BROWSE.find((item) => item.slug === normalized) || null;
}

export function expandQualificationTerms(raw: string): string[] {
  const value = raw.trim();
  if (!value) return [];
  const slug = value.toLowerCase().replace(/\s+/g, "-");
  const known =
    qualificationBySlug(slug) ||
    QUALIFICATION_BROWSE.find(
      (item) =>
        item.query.toLowerCase() === value.toLowerCase() ||
        item.label.en.toLowerCase() === value.toLowerCase()
    );
  const terms = known ? [value, known.query, ...known.terms] : [value];
  return [...new Set(terms.map((term) => term.trim()).filter(Boolean))];
}
