import type { BlogPost } from "./types";

export const meta: BlogPost["meta"] = {
  slug: "house-cleaning-prices-rwanda",
  locale: "en",
  category: "hiring",
  title: "House Cleaning Prices in Rwanda: Cleaning Company vs. Neighborhood Cleaner",
  description:
    "Compare everyday neighborhood cleaner rates with cleaning company packages in Kigali and across Rwanda. Learn what a fair daily or monthly price looks like.",
  keywords: [
    "house cleaning prices Rwanda",
    "house cleaning prices Kigali",
    "domestic cleaner Kigali cost",
    "cleaning company Kigali price",
  ],
  publishedAt: "2026-12-25",
  updatedAt: "2026-12-25",
  // Draft until the copy is signed off, then flip to "published".
  status: "published",
  reviewNote:
    "Copy from the Huza.app Developer Spec: House Cleaning Prices Blog (EN & RW, Dec 2026, corrected version). Company prices are as publicly listed in Kigali and should be re-checked before publishing. Flip to published after review.",
  quickAnswer:
    "A neighborhood cleaner in Kigali or elsewhere in Rwanda typically charges around 3,000 RWF per day for a standard visit, or 20,000 to 30,000+ RWF per month for regular help. Cleaning companies charge 8,500 to 56,000 RWF per standard visit and 40,000 to 150,000+ RWF per specialized job.",
  heroImage: "/blog/house-cleaning-prices-kigali-hero.webp",
  heroImageAlt:
    "Rwandan home cleaner wiping a wooden dining table in a sunlit Kigali living room",
  readMinutes: 4,
  faqs: [
    {
      question: "How much does a house cleaner cost in Kigali?",
      answer:
        "A neighborhood cleaner typically charges around 3,000 RWF per day for a standard visit covering mopping, sweeping, washing dishes, and laundry. For regular monthly help, rates commonly run from 20,000 RWF to 30,000 RWF or more, depending on how many days a week they come and the size of the home.",
    },
    {
      question: "Is a cleaning company more expensive than a neighborhood cleaner?",
      answer:
        "Yes. Cleaning companies charge 8,500 to 56,000 RWF per standard visit, because their rates cover a team, supervision, equipment, and sometimes supplies. A neighborhood cleaner has no agency fee or long commute, so the price is lower.",
    },
    {
      question: "What should I agree on before a cleaner starts?",
      answer:
        "Agree on the exact tasks, whether supplies are provided by you or the cleaner, and the pay and timing: whether you pay per day or per month, the arrival time, and the payment date.",
    },
  ],
  cta: {
    title: "Ready to hire or find work with confidence?",
    body: "Join households and skilled workers across Kigali on Huza.app, free to sign up, browse verified profiles, and communicate safely in-app. Read how we protect your information in our Privacy Policy.",
    button: "Open Huza.app (Free to Join) →",
  },
};

export function Body() {
  return (
    <>
      <p>
        If you search online for house cleaning prices in Rwanda, you will mostly
        find big agency packages. Those rates are useful for a one-off deep clean,
        but they look very different from what most families in Kigali and across
        Rwanda actually pay for everyday help.
      </p>
      <p>
        Whether you need someone to mop the house, wash dishes, and do laundry each
        week or a full team to deep clean a new home, here is a realistic breakdown
        of what cleaning costs today.
      </p>

      <h2>1. Independent neighborhood cleaners (everyday rates)</h2>
      <p>
        Most households in Kigali, Musanze, Huye, and Rubavu hire an independent
        cleaner directly from their neighborhood rather than booking a large
        company. Because there is no agency fee or long commute involved, prices
        are much more affordable:
      </p>
      <ul>
        <li>
          <strong>Per-day cleaning:</strong> Typically around 3,000 RWF per day for
          a standard visit covering mopping, sweeping, washing dishes, and laundry.
          Larger houses or extra chores can push the rate higher.
        </li>
        <li>
          <strong>Monthly part-time or regular help:</strong> Commonly 20,000 RWF,
          25,000 RWF, 30,000 RWF, or more per month, depending on how many days a
          week the person comes, the size of the home, and whether cooking or
          ironing is included.
        </li>
      </ul>
      <p>
        When you hire directly, you agree on the schedule, tasks, and payment upfront
        with the worker. Paying fairly and on time helps keep a reliable helper long
        term.
      </p>

      <h2>2. Cleaning company packages (one-off and specialized jobs)</h2>
      <p>
        Professional cleaning companies charge much more per visit because their
        rates cover a team of staff, supervision, equipment, overhead, and sometimes
        cleaning supplies. Based on publicly listed rates in Kigali:
      </p>
      <ul>
        <li>
          <strong>Standard apartment or house cleaning:</strong> Around 8,500 RWF
          (1 cleaner, 1 bedroom, 2 hours, without supplies), 15,000 RWF (1 cleaner,
          2 bedrooms, 3 hours, without supplies), up to 56,000 RWF (2 cleaners, 5
          bedrooms, 4 hours, with supplies).
        </li>
        <li>
          <strong>Deep cleaning and furniture:</strong> Carpet cleaning runs 10,000
          to 30,000 RWF (up to two carpets), couch cleaning runs 40,000 to 60,000
          RWF, and full deep cleaning starts at 150,000 RWF per session for a 1 to 2
          bedroom, single-floor home.
        </li>
      </ul>

      <h2>Quick comparison</h2>
      <div className="my-8 overflow-x-auto">
        <table className="w-full min-w-[32rem] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b-2 border-ink/20">
              <th scope="col" className="px-3 py-2 font-bold">Option</th>
              <th scope="col" className="px-3 py-2 font-bold">Typical price</th>
              <th scope="col" className="px-3 py-2 font-bold">Best for</th>
            </tr>
          </thead>
          <tbody>
            <tr className="border-b border-ink/10">
              <td className="px-3 py-2">Neighborhood cleaner (daily)</td>
              <td className="px-3 py-2">Around 3,000 RWF/day</td>
              <td className="px-3 py-2">Quick weekly reset, mopping, dishes, laundry</td>
            </tr>
            <tr className="border-b border-ink/10">
              <td className="px-3 py-2">Neighborhood cleaner (monthly)</td>
              <td className="px-3 py-2">20,000 to 30,000+ RWF/month</td>
              <td className="px-3 py-2">Ongoing household help on a budget</td>
            </tr>
            <tr className="border-b border-ink/10">
              <td className="px-3 py-2">Cleaning company (standard)</td>
              <td className="px-3 py-2">8,500 to 56,000 RWF/visit</td>
              <td className="px-3 py-2">Scheduled visits with company oversight</td>
            </tr>
            <tr>
              <td className="px-3 py-2">Cleaning company (deep clean / sofa)</td>
              <td className="px-3 py-2">40,000 to 150,000+ RWF/session</td>
              <td className="px-3 py-2">Move-ins, post-construction, carpets, couches</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2>Why hiring nearby makes a difference</h2>
      <p>
        Distance quietly drives up the cost and hassle of home help. A cleaner who
        has to take multiple buses across town spends extra money on transport and
        is more likely to arrive late during heavy rain or traffic.
      </p>
      <p>
        On <a href="https://huza.app">Huza.app</a>, workers are listed starting with
        those closest to you. You can see people right in your own neighborhood,
        compare their skills and schedules, and connect directly without paying
        agency markups. Workers with a verified badge have uploaded their national ID
        and had it reviewed by Huza. Note that ID review is not a criminal background
        check, so it is still smart to meet first and agree clearly on duties and pay.
      </p>
      <p>
        Looking for a helper for everyday household tasks? See{" "}
        <a href="/services/domestic-helper-kigali">domestic helpers in Kigali</a>.
      </p>

      <h2>Simple checklist before booking</h2>
      <ol>
        <li>
          <strong>List the exact tasks:</strong> Sweeping, mopping, dishes,
          hand-washing clothes, or deep kitchen cleaning.
        </li>
        <li>
          <strong>Clarify supplies:</strong> Confirm whether you provide soap,
          buckets, and brushes or if the cleaner brings them.
        </li>
        <li>
          <strong>Agree on pay and timing:</strong> State whether you are paying per
          day or per month, and confirm the exact arrival time and payment date.
        </li>
      </ol>
      <p>
        Ready to find help close to home? Browse nearby cleaners in Kigali and across
        Rwanda on Huza.app.
      </p>
    </>
  );
}
