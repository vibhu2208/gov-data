export type AgencySlide = {
  id: string;
  short: string;
  label: { en: string; hi: string };
  href: string;
};

/** Public agency hubs shown in the homepage strip. */
export const AGENCY_SLIDES: AgencySlide[] = [
  {
    id: "ssc",
    short: "SSC",
    label: { en: "Staff Selection Commission", hi: "कर्मचारी चयन आयोग" },
    href: "/search?group=ssc",
  },
  {
    id: "upsc",
    short: "UPSC",
    label: { en: "Union Public Service Commission", hi: "संघ लोक सेवा आयोग" },
    href: "/search?group=upsc",
  },
  {
    id: "ibps",
    short: "IBPS",
    label: { en: "Institute of Banking Personnel Selection", hi: "आईबीपीएस" },
    href: "/search?group=banking",
  },
  {
    id: "rrb",
    short: "RRB",
    label: { en: "Railway Recruitment Boards", hi: "रेलवे भर्ती बोर्ड" },
    href: "/search?group=railway",
  },
  {
    id: "sbi",
    short: "SBI",
    label: { en: "State Bank of India", hi: "भारतीय स्टेट बैंक" },
    href: "/exam/sbi-po",
  },
  {
    id: "defence",
    short: "DEF",
    label: { en: "Defence & Armed Forces", hi: "रक्षा एवं सशस्त्र बल" },
    href: "/search?group=defence",
  },
  {
    id: "ctet",
    short: "CTET",
    label: { en: "Central Teacher Eligibility Test", hi: "सीटीईटी" },
    href: "/exam/ctet",
  },
  {
    id: "gate",
    short: "GATE",
    label: { en: "Graduate Aptitude Test in Engineering", hi: "गेट" },
    href: "/exam/gate",
  },
  {
    id: "neet",
    short: "NEET",
    label: { en: "National Eligibility cum Entrance Test", hi: "नीट" },
    href: "/exam/neet-ug",
  },
];
