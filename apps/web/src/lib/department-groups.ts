export type DepartmentGroup = {
  slug: string;
  label: { en: string; hi: string };
  blurb: { en: string; hi: string };
  terms: string[];
};

export const DEPARTMENT_GROUPS: DepartmentGroup[] = [
  {
    slug: "railway",
    label: { en: "Railway", hi: "रेलवे" },
    blurb: { en: "RRB and railway recruitments", hi: "आरआरबी और रेलवे भर्तियाँ" },
    terms: ["Railway", "Railways", "RRB", "RRC"],
  },
  {
    slug: "banking",
    label: { en: "Banking", hi: "बैंकिंग" },
    blurb: { en: "IBPS, SBI and bank exams", hi: "आईबीपीएस, एसबीआई और बैंक परीक्षाएँ" },
    terms: ["Bank", "Banking", "IBPS", "SBI"],
  },
  {
    slug: "defence",
    label: { en: "Defence", hi: "रक्षा" },
    blurb: { en: "Army, Navy, Air Force and related forces", hi: "सेना, नौसेना, वायु सेना और संबंधित बल" },
    terms: [
      "Defence",
      "Defense",
      "Army",
      "Navy",
      "Air Force",
      "Coast Guard",
      "BSF",
      "CRPF",
    ],
  },
  {
    slug: "ssc",
    label: { en: "SSC", hi: "एसएससी" },
    blurb: { en: "Staff Selection Commission exams", hi: "कर्मचारी चयन आयोग परीक्षाएँ" },
    terms: ["SSC", "Staff Selection"],
  },
  {
    slug: "upsc",
    label: { en: "UPSC", hi: "यूपीएससी" },
    blurb: { en: "Civil services and UPSC exams", hi: "सिविल सेवा और यूपीएससी परीक्षाएँ" },
    terms: ["UPSC", "Union Public Service"],
  },
];

export function departmentGroupBySlug(slug: string): DepartmentGroup | null {
  return DEPARTMENT_GROUPS.find((group) => group.slug === slug) || null;
}

export function matchesDepartmentGroup(
  group: DepartmentGroup,
  title: string,
  department: string | null
): boolean {
  const haystack = `${title} ${department || ""}`.toLowerCase();
  return group.terms.some((term) => haystack.includes(term.toLowerCase()));
}
