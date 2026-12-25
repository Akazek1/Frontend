// Service landing pages for huza.app — one template, generated from this file.
//
// A page exists only for an entry with `published: true`. Set that flag only
// when the service has real workers in the app (see the supply report below).
// Unpublishing removes the page from the sitemap and serves it noindex.
//
// Copy rules (from the SEO brief):
//  - Each service needs its own text. Identical pages with only the title
//    swapped are ignored by Google.
//  - Never say "all workers are verified", "vetted" or "background-checked".
//    The Verified badge means the worker uploaded an ID and Huza checked it.
//  - No prices, no provider names, no provider listings on these pages.
//  - Kinyarwanda copy is not published until a native speaker has reviewed it
//    (`rw` stays undefined until then). The phrases below are the approved
//    search terms to use in that copy.

export type ServiceArrangement = "live-in" | "part-time" | "full-time";

export interface ServiceFaq {
  q: string;
  a: string;
}

export interface ServiceCopy {
  title: string; // <title>, unique per page
  metaDescription: string;
  h1: string;
  intro: string;
  includes: string; // what the service includes — specific to this service
  whoFor: string;
  faqs: ServiceFaq[]; // 3–5 per service
}

export interface ServiceEntry {
  slug: string; // URL segment, e.g. "house-cleaning-kigali"
  service: string; // short key used for grouping, e.g. "house-cleaning"
  appCategory?: string; // exact app category name, passed as ?category= (preferred)
  appSearch: string; // fallback ?search= value when no category exists in the app
  utmCampaign: string;
  arrangements: ServiceArrangement[]; // shown only if truly offered; [] = section hidden
  districts: string[]; // [] = Kigali-wide, no district section
  published: boolean; // human-set, backed by the supply report
  related: string[]; // slugs of 3–6 related service pages
  rwPhrases: string[]; // Egide-approved Kinyarwanda phrases for the visible copy
  en: ServiceCopy;
  // Kinyarwanda copy lives in services.rw.ts (reviewed flag gates publishing).
}

export const SERVICES: ServiceEntry[] = [
  {
    slug: "house-cleaning-kigali",
    service: "house-cleaning",
    appCategory: "House Cleaning",
    appSearch: "clean",
    utmCampaign: "house-cleaning-kigali",
    arrangements: [],
    districts: [],
    published: true,
    related: ["domestic-helper-kigali", "cooking-kigali", "plumbing-kigali"],
    rwPhrases: ["Umukozi ukora amasuku"],
    en: {
      title: "House cleaning in Kigali | Huza.app",
      metaDescription:
        "Find a house cleaner in Kigali. Compare worker profiles on Huza, chat with them and agree the details directly. Verified badges mean the worker's ID was checked.",
      h1: "Find a house cleaner in Kigali",
      intro:
        "Huza helps households in Kigali find a house cleaner for regular visits or a one-off deep clean. Compare worker profiles in the app, message the people you like, and agree the details directly with them.",
      includes:
        "A house cleaner can take care of the rooms you need: floors, kitchen, bathroom and general tidying. Agree the tasks and hours with the worker before the first visit, so you both know what to expect.",
      whoFor:
        "Households in Kigali that want help with regular cleaning, a few hours a week, or a one-off clean before a move or an event.",
      faqs: [
        {
          q: "How do I find a house cleaner on Huza?",
          a: "Open the cleaning services in the Huza app, compare worker profiles, and message the workers you want to speak to. You agree the price and hours with them directly.",
        },
        {
          q: "Can I book a one-off clean?",
          a: "Workers list the services they offer. Ask any worker in your message whether they take one-off jobs as well as regular visits.",
        },
        {
          q: "What does the Verified badge mean?",
          a: "Providers with a Verified badge uploaded their ID and Huza checked it. ID review is not a criminal background check.",
        },
      ],
    },
  },
  {
    slug: "domestic-helper-kigali",
    service: "domestic-helper",
    appCategory: "House Boy / House Girl",
    appSearch: "helper",
    utmCampaign: "domestic-helper-kigali",
    arrangements: [],
    districts: [],
    published: true,
    related: ["house-cleaning-kigali", "cooking-kigali", "plumbing-kigali"],
    rwPhrases: ["Umukozi wo mu rugo i Kigali", "Umukozi wo mu rugo"],
    en: {
      title: "Domestic helper in Kigali | Huza.app",
      metaDescription:
        "Find a domestic helper in Kigali for everyday household tasks. Compare profiles on Huza, message workers and agree the details directly.",
      h1: "Find a domestic helper in Kigali",
      intro:
        "A domestic helper supports the household with everyday tasks. On Huza, you can compare workers' experience and availability before you choose one, then agree the work with them directly.",
      includes:
        "A domestic helper can handle everyday household tasks such as cleaning, laundry, tidying and errands. Write down the tasks you need and the hours you can offer, and share them in your first message so the worker can confirm.",
      whoFor:
        "Families in Kigali who need a regular helper for daily household tasks.",
      faqs: [
        {
          q: "What tasks does a domestic helper do?",
          a: "The tasks depend on what you agree with the worker, such as cleaning, laundry, tidying and errands. Discuss your list before the first day.",
        },
        {
          q: "Can I agree set hours?",
          a: "Yes. Agree the days and hours with the worker in chat. Arrangements are shown on profiles only where workers offer them.",
        },
        {
          q: "Is a Verified badge a background check?",
          a: "No. Providers with a Verified badge uploaded their ID and Huza checked it. ID review is not a criminal background check, so ask the worker about their references too.",
        },
      ],
    },
  },
  {
    slug: "cooking-kigali",
    service: "cooking",
    appCategory: "Cooking",
    appSearch: "cook",
    utmCampaign: "cooking-kigali",
    arrangements: [],
    districts: [],
    published: true,
    related: ["domestic-helper-kigali", "house-cleaning-kigali", "plumbing-kigali"],
    rwPhrases: [],
    en: {
      title: "Home cook in Kigali | Huza.app",
      metaDescription:
        "Find a home cook in Kigali for family meals or a small gathering. Compare profiles on Huza, share your menu and agree the details directly with the cook.",
      h1: "Find a home cook in Kigali",
      intro:
        "Huza helps households in Kigali find a cook who prepares meals at home. Compare profiles, share what you want to eat, and agree the arrangements with the cook in chat.",
      includes:
        "A home cook prepares meals in your kitchen, from everyday family cooking to food for a small gathering. Say how many people you are cooking for, any dietary needs, and how often you need meals, so the cook can tell you what they can do.",
      whoFor:
        "Households in Kigali that want regular home-cooked meals, or cooking help for a small event.",
      faqs: [
        {
          q: "Can a cook prepare food for an event?",
          a: "Some workers take on small events as well as regular meals. Ask the worker directly in the app.",
        },
        {
          q: "Who buys the ingredients?",
          a: "Agree this with the cook before they start, so the price and shopping arrangements are clear to both of you.",
        },
        {
          q: "How do I hire a cook for regular meals?",
          a: "Message the cooks whose profiles fit your needs, then agree the days, the number of meals and the price together in chat.",
        },
      ],
    },
  },
  {
    slug: "home-tutor-kigali",
    service: "home-tutor",
    appCategory: "Home Tutor",
    appSearch: "tutor",
    utmCampaign: "home-tutor-kigali",
    arrangements: [],
    districts: [],
    published: true,
    related: ["domestic-helper-kigali", "cooking-kigali", "house-cleaning-kigali"],
    rwPhrases: [],
    en: {
      title: "Home tutor in Kigali | Huza.app",
      metaDescription:
        "Find a home tutor in Kigali for school subjects and homework help. Compare profiles on Huza, message tutors and agree lessons directly.",
      h1: "Find a home tutor in Kigali",
      intro:
        "Huza helps families in Kigali find a tutor who teaches at home. Compare profiles, message the tutors you are interested in, and agree the subjects, times and fees with them directly.",
      includes:
        "A home tutor helps with school subjects and homework, either in regular sessions or before exams. Tell the tutor the subject, the class level and how many sessions you need, so they can say whether they can help.",
      whoFor:
        "Parents in Kigali who want a tutor to visit the home for regular lessons or exam preparation.",
      faqs: [
        {
          q: "Which subjects can a tutor teach?",
          a: "It depends on the tutor. Check each profile for the subjects they list, and message them to confirm.",
        },
        {
          q: "Where are the lessons held?",
          a: "This page is for tutors who come to the home. Confirm the address and times with the tutor before the first lesson.",
        },
        {
          q: "What does the Verified badge mean?",
          a: "Providers with a Verified badge uploaded their ID and Huza checked it. It does not check teaching qualifications, so ask the tutor about their experience.",
        },
      ],
    },
  },
  {
    slug: "plumbing-kigali",
    service: "plumbing",
    appCategory: "Plumbing",
    appSearch: "plumb",
    utmCampaign: "plumbing-kigali",
    arrangements: [],
    districts: [],
    published: true,
    related: ["electrician-kigali", "house-cleaning-kigali", "domestic-helper-kigali"],
    rwPhrases: [],
    en: {
      title: "Plumbing in Kigali | Huza.app",
      metaDescription:
        "Find a plumber in Kigali for leaking taps, blocked drains and pipe repairs. Compare profiles on Huza, describe the job and agree the price directly.",
      h1: "Find a plumber in Kigali",
      intro:
        "Huza helps households in Kigali find a plumber. Compare profiles, describe the problem, and agree the work and the price with the plumber directly.",
      includes:
        "A plumber can repair leaking taps, blocked drains, toilets and pipes, and fit new fixtures. Describe the problem and where it is in your message, so the plumber can tell you what they need to see or bring.",
      whoFor:
        "Homeowners and renters in Kigali with a repair or installation job, from a dripping tap to a blocked drain.",
      faqs: [
        {
          q: "What plumbing jobs can I post?",
          a: "Common jobs include leaks, blocked drains, taps, toilets and pipe repairs. Describe your job in your message.",
        },
        {
          q: "Should I agree the price first?",
          a: "Yes. Agree the price with the plumber before they start work, so there are no surprises.",
        },
        {
          q: "What does the Verified badge mean?",
          a: "Providers with a Verified badge uploaded their ID and Huza checked it. It does not check trade qualifications, so ask about the work they have done before.",
        },
      ],
    },
  },
  {
    slug: "electrician-kigali",
    service: "electrician",
    appCategory: "Electrician",
    appSearch: "electric",
    utmCampaign: "electrician-kigali",
    arrangements: [],
    districts: [],
    published: true,
    related: ["plumbing-kigali", "house-cleaning-kigali", "domestic-helper-kigali"],
    rwPhrases: [],
    en: {
      title: "Electrician in Kigali | Huza.app",
      metaDescription:
        "Find an electrician in Kigali for lights, sockets and wiring faults. Compare profiles on Huza, describe the fault and agree the work directly.",
      h1: "Find an electrician in Kigali",
      intro:
        "Huza helps households in Kigali find an electrician. Compare profiles, describe the fault, and agree the work and the price with the electrician directly.",
      includes:
        "An electrician can help with lights, sockets, switches and wiring faults in your home. Explain what is not working and when it started. If you smell burning or see sparks, switch off at the mains before anyone visits.",
      whoFor:
        "Homeowners and renters in Kigali with an electrical fault, a new installation, or a light or socket to fit.",
      faqs: [
        {
          q: "Can I get an electrician urgently?",
          a: "Availability varies by worker. Check the availability shown on profiles, and message workers to ask whether they can come soon.",
        },
        {
          q: "How do I know an electrician is qualified?",
          a: "Huza does not check trade qualifications. Ask about the electrician's experience and past work before you hire them.",
        },
        {
          q: "What does the Verified badge mean?",
          a: "Providers with a Verified badge uploaded their ID and Huza checked it. ID review is not a criminal background check.",
        },
      ],
    },
  },
];

// Questions every service page answers, added after each page's own questions
// (up to 5 in total). Kept here once so the six pages stay consistent.
// Price is deliberately not answered: no cost figures are approved yet.
const COMMON_EN: ServiceFaq[] = [
  {
    q: "How do I contact a worker?",
    a: "Open the worker's profile in the Huza app and send a message from there.",
  },
  {
    q: "Is Huza free to join?",
    a: "Yes. Joining Huza is free, as stated on the homepage.",
  },
];

for (const s of SERVICES) {
  for (const f of COMMON_EN) {
    if (s.en.faqs.length >= 5) break;
    if (!s.en.faqs.some((x) => x.q === f.q)) s.en.faqs.push({ ...f });
  }
}

// Published English service pages. Only these are indexed and in the sitemap.
export function publishedServices(): ServiceEntry[] {
  return SERVICES.filter((s) => s.published);
}

export function findService(slug: string): ServiceEntry | undefined {
  return SERVICES.find((s) => s.slug === slug);
}

// Deep link into the app, pre-filtered by search term, with UTM tags.
// The app does not read a language parameter yet (language is cookie-based);
// that is a small app task before the Kinyarwanda pages go live.
export function appLink(entry: ServiceEntry): string {
  const base = process.env.NEXT_PUBLIC_APP_URL || "https://app.huza.app";
  // A category filter is exact (the app matches the category name), so it wins
  // over free-text search, which can also match descriptions and provider names.
  const filter: Record<string, string> = entry.appCategory
    ? { category: entry.appCategory }
    : { search: entry.appSearch };
  const params = new URLSearchParams({
    ...filter,
    utm_source: "huza-site",
    utm_medium: "service-page",
    utm_campaign: entry.utmCampaign,
  });
  return `${base}/service?${params.toString()}`;
}
