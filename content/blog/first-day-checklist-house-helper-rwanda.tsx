import Link from "next/link";
import type { BlogPost } from "./types";

export const meta: BlogPost["meta"] = {
  slug: "first-day-checklist-house-helper-rwanda",
  locale: "en",
  alternateSlug: "umunsi-wa-mbere-n-umukozi-wo-mu-rugo",
  category: "hiring",
  title: "Your First-Day Checklist When Starting With a New House Helper or Nanny",
  description:
    "A simple first-day checklist for welcoming a new house helper, maid, cleaner, or nanny in Kigali and across Rwanda so both sides start off clear and confident.",
  keywords: ["new house helper first day", "nanny first day checklist Rwanda", "house helper Kigali"],
  publishedAt: "2026-12-27",
  updatedAt: "2026-12-27",
  status: "published",
  reviewNote:
    "Copy verbatim from \"Developer Spec: Batch 1 Blogs\" (27 Dec 2026). Cited articles need re-checking before publishing.",
  heroImage: "/blog/first-day-checklist-hero.webp",
  heroImageAlt:
    "A Kigali employer showing a new house helper around the kitchen on the first day",
  related: [
    { href: "/blog/elderly-care-home-caregiver-rwanda", label: "Finding Compassionate Elderly Care and Home Caregivers in Rwanda" },
    { href: "/blog/get-hired-faster-cleaners-helpers-huza", label: "How Cleaners and Helpers Get Hired Faster on Huza.app" },
    { href: "/blog/house-cleaning-prices-rwanda", label: "House Cleaning Prices in Rwanda: Cleaning Company vs. Neighborhood Cleaner" },
    { href: "/services/domestic-helper-kigali", label: "Domestic helpers in Kigali" },
    { href: "/services/house-cleaning-kigali", label: "House cleaning in Kigali" },
    { href: "/services/cooking-kigali", label: "Cooks in Kigali" },
  ],
};

export function Body() {
  return (
    <>
      <p>
        Hiring a new house helper, maid, cleaner, or nanny in Kigali or elsewhere in Rwanda is a big relief, but the first day sets the tone for everything that follows. Most frustrations happen not because someone is bad at their job, but because expectations were never explained clearly at the start.
      </p>
      <p>
        Whether you connected with someone nearby on <a href="https://app.huza.app/">Huza.app</a> for daily cleaning or full-time childcare, taking 30 minutes on day one saves weeks of guesswork later. As a recent <a href="https://www.kigalitoday.com/agaseke-ka-weekend/munyakazi/article/biracyari-ngombwa-gutunga-umukozi-wo-mu-rugo-i-kigali">Kigali Today discussion (Nov 2026)</a> highlighted on how busy Kigali households weigh daily visits against live-in help, setting crystal-clear expectations from day one is what makes either arrangement work smoothly.
      </p>
      <h2>Before They Arrive</h2>
      <ul>
        <li><strong>Review your agreement in chat:</strong> Confirm the exact arrival time, daily tasks, weekly rest day, and agreed pay (daily or monthly) right inside your Huza.app chat so both sides have a clear record.</li>
        <li><strong>Check supplies and basics:</strong> Make sure soap, mops, buckets, clean clothes, or baby essentials are easy to find.</li>
        <li><strong>Set up a warm welcome:</strong> Plan a quick walk-through of the house instead of rushing out the door five minutes after they arrive.</li>
      </ul>
      <h2>The First-Hour Walk-Through</h2>
      <ul>
        <li><strong>Show every room and storage spot:</strong> Point out where cleaning supplies, laundry baskets, trash bags, and kitchen tools live.</li>
        <li><strong>Walk through house priorities:</strong> For a domestic worker or housekeeper, explain which chores matter most each day (for example, dishes and mopping first, laundry twice a week). For a nanny or babysitter, walk through nap times, meals, allergies, and screen-time rules.</li>
        <li><strong>Prevent chore creep:</strong> A landmark report covered by <a href="https://www.newtimes.co.rw/article/118448/News/domestic-workers-do-more-than-house-chores--report/amp">The New Times (2015)</a> revealed house helpers working up to 17 to 18.5 hours a day when tasks expanded unchecked, serving as a reminder why agreeing on priorities upfront protects everyone from burnout.</li>
        <li><strong>Share safety basics:</strong> Show how locks, gas stoves, water heaters, and circuit breakers work, and leave emergency phone numbers on a simple note in the kitchen.</li>
      </ul>
      <h2>Agree on Communication & Rhythm</h2>
      <ul>
        <li><strong>Set start, break, and finish times:</strong> A clear end time helps prevent burnout and keeps energy high.</li>
        <li><strong>Pick a check-in time:</strong> Spend five minutes together at the end of day one to ask, “Did anything feel confusing today?”</li>
        <li><strong>Keep pay clear and predictable:</strong> Confirm how and when payment happens (for example, on the last day of the month or right after each daily visit).</li>
        <li><strong>Use Huza.app’s shared Tasks list:</strong> Inside an active job chat, tap the Tasks clipboard icon to keep day-one chores in one place. Both the employer and the worker can add items (labeled Added by Employer or Added by Worker) and drag tasks to reorder what comes first.</li>
      </ul>
      <div className="my-8 grid grid-cols-2 items-start gap-4">
        <figure>
          {/* eslint-disable-next-line @next/next/no-img-element -- static asset */}
          <img
            src="/blog/in-app-chat-tasks-preview.webp"
            alt="Huza.app job chat showing day-one messages and the Tasks icon"
            width={800}
            height={1285}
            loading="lazy"
            className="h-auto w-full rounded-2xl ring-1 ring-black/10"
          />
          <figcaption className="mt-2 text-center text-xs text-ink-subtle">Job chat with the Tasks icon</figcaption>
        </figure>
        <figure>
          {/* eslint-disable-next-line @next/next/no-img-element -- static asset */}
          <img
            src="/blog/in-app-tasks-panel-preview.webp"
            alt="Huza.app Tasks panel listing chores added by the employer and the worker"
            width={800}
            height={1308}
            loading="lazy"
            className="h-auto w-full rounded-2xl ring-1 ring-black/10"
          />
          <figcaption className="mt-2 text-center text-xs text-ink-subtle">Shared Tasks list</figcaption>
        </figure>
      </div>
      <h2>Quick Reminder on Trust</h2>
      <p>
        On Huza.app, workers with a Verified badge uploaded their national ID and had it checked by our team. Note that ID review is not a criminal background check, so pairing it with reading reviews left on the app, past references, and a clear first-day walk-through helps everyone feel safe. Painful child-safety incidents reported in Rwanda, including a September 2025 case in Rusizi covered by <a href="https://igihe.com/mu-rwanda/article/rusizi-umukozi-wo-mu-rugo-yatawe-muri-yombi-akekwaho-gutwika-umwana">IGIHE</a>, remind every family never to rush onboarding or skip reference checks.
      </p>
      <p>
        Still looking for a reliable helper near your neighborhood? Browse profiles free on <a href="https://app.huza.app/">Huza.app</a> or see <Link href="/services/domestic-helper-kigali">domestic helpers in Kigali</Link>.
      </p>
    </>
  );
}
