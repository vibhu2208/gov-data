import type { PageType } from "@prisma/client";
import type { Lang } from "@/lib/i18n";

export type CategoryIconName =
  | "briefcase"
  | "id-card"
  | "result"
  | "key"
  | "book"
  | "graduation"
  | "badge"
  | "users"
  | "megaphone"
  | "info";

export type PublicCategory = {
  id: PageType;
  href: string;
  icon: CategoryIconName;
  label: { en: string; hi: string };
  shortLabel: { en: string; hi: string };
  description: { en: string; hi: string };
};

export const PUBLIC_CATEGORIES: PublicCategory[] = [
  {
    id: "job",
    href: "/jobs",
    icon: "briefcase",
    label: { en: "Latest Jobs", hi: "नवीनतम नौकरियाँ" },
    shortLabel: { en: "Jobs", hi: "नौकरियाँ" },
    description: {
      en: "Verified government recruitments with official apply links.",
      hi: "आधिकारिक आवेदन लिंक के साथ सत्यापित सरकारी भर्तियाँ।",
    },
  },
  {
    id: "admit_card",
    href: "/admit-card",
    icon: "id-card",
    label: { en: "Admit Cards", hi: "एडमिट कार्ड" },
    shortLabel: { en: "Admit Card", hi: "एडमिट कार्ड" },
    description: {
      en: "Hall tickets and download notices, checked against the source.",
      hi: "स्रोत से जाँचे गए हॉल टिकट और डाउनलोड सूचनाएँ।",
    },
  },
  {
    id: "result",
    href: "/result",
    icon: "result",
    label: { en: "Results", hi: "परिणाम" },
    shortLabel: { en: "Result", hi: "परिणाम" },
    description: {
      en: "Merit lists, cut-offs and result notices with official links.",
      hi: "आधिकारिक लिंक के साथ मेरिट सूची, कट-ऑफ और परिणाम।",
    },
  },
  {
    id: "answer_key",
    href: "/answer-key",
    icon: "key",
    label: { en: "Answer Keys", hi: "उत्तर कुंजी" },
    shortLabel: { en: "Answer Key", hi: "उत्तर कुंजी" },
    description: {
      en: "Provisional and final keys, including objection windows.",
      hi: "आपत्ति अवधि सहित अस्थायी और अंतिम उत्तर कुंजी।",
    },
  },
  {
    id: "syllabus",
    href: "/syllabus",
    icon: "book",
    label: { en: "Syllabus", hi: "पाठ्यक्रम" },
    shortLabel: { en: "Syllabus", hi: "पाठ्यक्रम" },
    description: {
      en: "Exam pattern and syllabus PDFs from issuing departments.",
      hi: "विभागों द्वारा जारी परीक्षा पैटर्न और पाठ्यक्रम।",
    },
  },
  {
    id: "admissions",
    href: "/admissions",
    icon: "graduation",
    label: { en: "Admissions", hi: "प्रवेश" },
    shortLabel: { en: "Admission", hi: "प्रवेश" },
    description: {
      en: "Entrance, counselling and admission-related notifications.",
      hi: "प्रवेश परीक्षा, काउंसलिंग और प्रवेश संबंधी सूचनाएँ।",
    },
  },
  {
    id: "outsourcing",
    href: "/outsourcing-jobs",
    icon: "users",
    label: { en: "Outsourcing", hi: "आउटसोर्सिंग" },
    shortLabel: { en: "Outsourcing", hi: "आउटसोर्सिंग" },
    description: {
      en: "Contract and manpower openings published by departments.",
      hi: "विभागों द्वारा जारी अनुबंध और मैनपावर भर्तियाँ।",
    },
  },
  {
    id: "certificate",
    href: "/certificate",
    icon: "badge",
    label: { en: "Certificates", hi: "प्रमाणपत्र" },
    shortLabel: { en: "Certificate", hi: "प्रमाणपत्र" },
    description: {
      en: "Caste, income, EWS and other certificate-related notices.",
      hi: "जाति, आय, EWS और अन्य प्रमाणपत्र संबंधी सूचनाएँ।",
    },
  },
  {
    id: "notice",
    href: "/notices",
    icon: "megaphone",
    label: { en: "Notices", hi: "सूचनाएँ" },
    shortLabel: { en: "Notices", hi: "सूचनाएँ" },
    description: {
      en: "Circulars, corrigenda and public notices with source links.",
      hi: "स्रोत लिंक के साथ परिपत्र, शुद्धिपत्र और सार्वजनिक सूचनाएँ।",
    },
  },
  {
    id: "important_information",
    href: "/important-information",
    icon: "info",
    label: { en: "Important Info", hi: "महत्वपूर्ण जानकारी" },
    shortLabel: { en: "Important", hi: "महत्वपूर्ण" },
    description: {
      en: "Date extensions, clarifications and other must-read updates.",
      hi: "तिथि विस्तार, स्पष्टीकरण और अन्य आवश्यक अपडेट।",
    },
  },
];

export function categoryLabel(category: PublicCategory, lang: Lang, short = false) {
  return (short ? category.shortLabel : category.label)[lang];
}

export function categoryIsActive(category: PublicCategory, pathname: string) {
  if (category.id === "notice") {
    return pathname === "/notices" || pathname.startsWith("/notice");
  }
  return pathname === category.href || pathname.startsWith(`${category.href}/`);
}

export function formatUpdateCount(count: number | undefined, lang: Lang) {
  if (count == null) return lang === "hi" ? "देखें" : "Browse";
  if (lang === "hi") return `${count} अपडेट`;
  return count === 1 ? "1 update" : `${count} updates`;
}
