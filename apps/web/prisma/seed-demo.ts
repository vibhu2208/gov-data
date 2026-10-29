import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const samples = [
    {
      slug: "ssc-cgl-2026-notification",
      title: "SSC CGL 2026 Notification: Dates, Eligibility, Apply",
      department: "Staff Selection Commission (SSC)",
      pageType: "job" as const,
      officialUrl: "https://ssc.gov.in/",
      summary:
        "Combined Graduate Level examination notification summary for demonstration. Verify all facts on the official SSC website before applying.",
      fields: {
        notificationDate: "2026-09-01",
        startDate: "2026-10-01",
        lastDate: "2026-12-15",
        examDate: "Not Announced",
        ageCutoffDate: "2026-08-01",
        vacanciesTotal: 7500,
        vacanciesUR: 3200,
        vacanciesOBC: 1800,
        vacanciesSC: 1100,
        vacanciesST: 550,
        vacanciesEWS: 850,
        salary: "Pay Level 4–7 as per 7th CPC",
        payLevel: "Level 4–7",
        ageMin: 18,
        ageMax: 32,
        qualification: "Graduate",
        educationalQualification:
          "Bachelor's degree from a recognised university or equivalent.",
        ageRelaxation: "As per Government of India rules for reserved categories.",
        feeGeneral: 100,
        feeOther: 0,
        applyMode: "Online",
        eligibility:
          "Indian citizens with a bachelor's degree from a recognised university.",
        selectionSteps: [
          "Tier-I computer-based examination",
          "Tier-II computer-based examination",
          "Document verification",
        ],
        howToApplySteps: [
          "Open the official SSC website.",
          "Complete One-Time Registration if needed.",
          "Fill the CGL application form.",
          "Upload documents and pay the fee.",
          "Submit before the last date and save the confirmation.",
        ],
        documents: [
          { label: "Photograph and signature", mandatory: true },
          { label: "Educational certificates", mandatory: true },
          {
            label: "Category certificate",
            mandatory: false,
            note: "If claiming reservation",
          },
        ],
        links: [
          {
            label: "Official recruitment website",
            href: "https://ssc.gov.in/",
            kind: "website",
          },
          {
            label: "Apply on official website",
            href: "https://ssc.gov.in/",
            kind: "apply",
            primary: true,
          },
        ],
        state: "All India",
        faqs: [
          {
            q: "What is the last date to apply?",
            a: "Check the official notice; demo last date is 15 Dec 2026.",
          },
          {
            q: "Where should I apply?",
            a: "Only on the official SSC website linked on this page.",
          },
        ],
      },
    },
    {
      slug: "ssc-cgl-2026-admit-card",
      title: "SSC CGL 2026 Admit Card Download",
      department: "Staff Selection Commission (SSC)",
      pageType: "admit_card" as const,
      officialUrl: "https://ssc.gov.in/",
      summary: "Admit card download steps for SSC CGL 2026 (demo content).",
      fields: {
        examDate: "2026-06-01",
        instructions: "Download the admit card from the official SSC site using registration number and password.",
        state: "All India",
      },
    },
    {
      slug: "ssc-cgl-2025-result",
      title: "SSC CGL 2025 Result",
      department: "Staff Selection Commission (SSC)",
      pageType: "result" as const,
      officialUrl: "https://ssc.gov.in/",
      summary: "Result check steps for SSC CGL 2025 (demo content).",
      fields: {
        resultDate: "2026-01-10",
        howToApply: "Open the official result PDF or login module on ssc.gov.in.",
        state: "All India",
      },
    },
    {
      slug: "ibps-po-2026-notification",
      title: "IBPS PO 2026 Recruitment Notification",
      department: "Institute of Banking Personnel Selection (IBPS)",
      pageType: "job" as const,
      officialUrl: "https://www.ibps.in/",
      summary: "Probationary Officer recruitment demo page for IBPS.",
      fields: {
        lastDate: "2026-11-30",
        vacanciesTotal: 4000,
        qualification: "Graduate",
        ageMin: 20,
        ageMax: 30,
        feeGeneral: 850,
        state: "All India",
        eligibility: "Graduate in any discipline from a recognised university.",
      },
    },
    {
      slug: "ssc-cgl-2026-corrigendum-notice",
      title: "SSC CGL 2026 Official Notice — Corrigendum",
      department: "Staff Selection Commission (SSC)",
      pageType: "notice" as const,
      officialUrl: "https://ssc.gov.in/",
      summary:
        "Demo official notice / corrigendum page. Verify all facts on the official SSC website.",
      fields: {
        notificationDate: "2026-10-05",
        howToApply:
          "Read the official corrigendum PDF on the SSC website and follow the revised instructions.",
        state: "All India",
        faqs: [
          {
            q: "Is this a new recruitment?",
            a: "No. This demo page is an official notice / corrigendum type, not a fresh vacancy advertisement.",
          },
        ],
      },
    },
  ];

  let parentId: string | null = null;

  for (const s of samples) {
    const data = {
      title: s.title,
      department: s.department,
      pageType: s.pageType,
      status: "published" as const,
      officialUrl: s.officialUrl,
      summary: s.summary,
      fields: s.fields,
      verifiedAt: new Date(),
      ...(s.pageType !== "job" && parentId ? { parentJobId: parentId } : {}),
    };
    const job = await prisma.job.upsert({
      where: { slug: s.slug },
      update: data,
      create: { slug: s.slug, ...data },
    });
    if (s.pageType === "job" && s.slug.includes("ssc-cgl-2026")) {
      parentId = job.id;
    }
  }

  console.log("Seeded demo published jobs for MyGovResult web.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
