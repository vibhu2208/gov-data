export type TrustPage = {
  slug: string;
  title: string;
  description: string;
  body: string[];
};

export const trustPages: TrustPage[] = [
  {
    slug: "about",
    title: "About MyGovResult",
    description: "Who we are and how we publish government job information.",
    body: [
      "MyGovResult helps students and graduates find government jobs, admit cards and results with clear key facts and a link to the official source on every page.",
      "We are an independent editorial site. We are not affiliated with any government body and do not charge users to view job information.",
      "Replace this draft with your real editorial lead names and contact email before launch.",
    ],
  },
  {
    slug: "contact",
    title: "Contact",
    description: "How to reach the MyGovResult editorial team.",
    body: [
      "Email: contact@mygovresult.example (replace with your domain email).",
      "For corrections, use the Corrections page and include the page URL plus the official notice link.",
    ],
  },
  {
    slug: "editorial-policy",
    title: "Editorial policy",
    description: "How MyGovResult verifies and updates job pages.",
    body: [
      "Every published page must include an official source URL and a last-verified date.",
      "Pages missing required blocks stay in draft in the admin CMS and are not shown publicly.",
      "We update pages when official notices change and keep closed jobs online with a Closed banner.",
    ],
  },
  {
    slug: "corrections",
    title: "Corrections",
    description: "How readers can report errors.",
    body: [
      "If you find an error, email contact@mygovresult.example with the page URL, what is wrong, and a link to the official notice.",
      "We aim to review correction requests quickly and update the verified date when facts change.",
    ],
  },
  {
    slug: "privacy",
    title: "Privacy policy",
    description: "How MyGovResult handles visitor data.",
    body: [
      "We collect basic analytics and may use cookies for language preference and install prompts.",
      "Alert subscriptions (email, push, WhatsApp) will be documented here when those features go live.",
      "Replace this draft with counsel-reviewed privacy text before collecting personal data.",
    ],
  },
  {
    slug: "terms",
    title: "Terms of use",
    description: "Terms for using MyGovResult.",
    body: [
      "Content is provided for information only. Always apply and verify on official government websites.",
      "You may not scrape our site in a way that harms service availability.",
      "Replace this draft with legal terms before launch.",
    ],
  },
  {
    slug: "disclaimer",
    title: "Disclaimer",
    description: "MyGovResult is not a government website.",
    body: [
      "MyGovResult is not a government website and does not claim any official endorsement.",
      "We do not use government emblems. Official apply and download actions happen on the issuing department’s site.",
      "We are not responsible for decisions made solely on the basis of secondary summaries.",
    ],
  },
];

export function getTrustPage(slug: string) {
  return trustPages.find((p) => p.slug === slug);
}
