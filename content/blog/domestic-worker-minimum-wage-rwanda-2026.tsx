import { APP_CONFIG } from "@/constant/app.config";
import type { BlogPost } from "./types";

const APP = APP_CONFIG.appUrl;

export const meta: BlogPost["meta"] = {
  slug: "domestic-worker-minimum-wage-rwanda-2026",
  locale: "en",
  title: "Paying a Domestic Worker in Rwanda: What the Law Says (2026)",
  description:
    "Does Rwanda have a minimum wage for domestic workers in 2026? Learn what Law No. 66/2018 says, how to agree on fair pay, and tips for Kigali households and workers.",
  keywords: [
    "domestic worker minimum wage Rwanda",
    "domestic worker pay Rwanda",
    "Law No. 66/2018 domestic workers",
  ],
  publishedAt: "2026-12-22",
  status: "published",
  reviewNote:
    "Copy from the Huza.app Developer & Blog Content Spec (Dec 2026). Legal point (Art. 68, Law 66/2018: minimum wage set by ministerial order; no order known to be adopted) checked against public sources in Dec 2026. Confirm the current position with MIFOTRA before publishing, then flip to published.",
  heroImage: "/blog/domestic-worker-pay-rwanda-hero.webp",
  heroImageAlt:
    "Rwandan household employer and domestic worker discussing clear job terms and fair pay in Kigali",
};

export function Body() {
  return (
    <>
      <p>
        <strong>Quick takeaway:</strong> Under Article 68 of Rwanda&rsquo;s Law
        Regulating Labour (No. 66/2018), minimum wages are set by a ministerial
        order. No minimum-wage order has been adopted yet, so pay for domestic work
        is in practice agreed directly between the employer and the worker &mdash;
        making clear, upfront agreements essential for both sides.
      </p>
      <p>
        Whether you are hiring a housekeeper, cook, nanny, or gardener in
        Kigali&mdash;or looking for your next job&mdash;one of the first questions
        is always the same: What is a fair wage? Because most domestic work is
        still arranged informally through word-of-mouth or WhatsApp groups,
        expectations are often left unspoken until a disagreement happens. Here is
        what the law says and how to handle pay fairly and transparently.
      </p>

      <h2>Does Rwanda have a minimum wage for domestic workers in 2026?</h2>
      <p>
        Under Article 68 of Law No. 66/2018 of 30/08/2018 regulating labour in
        Rwanda, &ldquo;An Order of the Minister in charge of labour determines
        minimum wage.&rdquo; No minimum-wage order has been adopted yet, so pay is
        in practice negotiated directly between employers and workers. Check with
        MIFOTRA whether a current ministerial order applies to a specific category
        before you agree on pay.
      </p>
      <p>In practice, household pay in Kigali varies widely depending on:</p>
      <ul>
        <li>
          <strong>Work arrangement:</strong> Full-time live-in vs. live-out vs.
          part-time/on-demand visits.
        </li>
        <li>
          <strong>Scope of work:</strong> Single-duty help (e.g., cleaning once or
          twice a week) versus managing cooking, laundry, and childcare every day.
        </li>
        <li>
          <strong>Experience and verification:</strong> Years of experience,
          references, language skills, and identity verification.
        </li>
        <li>
          <strong>Location and transport:</strong> Commute distance across Gasabo,
          Kicukiro, or Nyarugenge when a worker lives outside the home.
        </li>
      </ul>
      {/* eslint-disable-next-line @next/next/no-img-element -- static asset */}
      <img
        src="/blog/domestic-worker-agreement-checklist.webp"
        alt="Checklist of key points to agree on when hiring a domestic worker in Rwanda"
        width={1080}
        height={720}
        loading="lazy"
        className="my-8 w-full rounded-2xl ring-1 ring-black/5"
      />

      <h2>6 things to agree on before day one</h2>
      <p>
        Even when hiring informally, putting key expectations in writing (or
        confirming them inside your chat before work begins) prevents
        misunderstandings for both households and workers:
      </p>
      <ol>
        <li>
          <strong>Exact pay amount and schedule:</strong> State the amount clearly
          in Rwandan francs (RWF) and whether it is paid weekly, bi-weekly, or
          monthly.
        </li>
        <li>
          <strong>Payment method:</strong> Agree on a traceable method such as MTN
          MoMo, Airtel Money, or bank transfer&mdash;and confirm who handles any
          transfer fees.
        </li>
        <li>
          <strong>Working hours and duties:</strong> List core responsibilities
          (cleaning, cooking, childcare, gardening) and normal start/end times so
          neither side faces surprise overtime.
        </li>
        <li>
          <strong>Rest days and leave:</strong> Clarify weekly rest days, public
          holidays, and how time off is requested in advance.
        </li>
        <li>
          <strong>Meals, housing, and supplies (for live-in roles):</strong>{" "}
          Confirm whether meals, accommodation, and cleaning supplies are provided
          by the household.
        </li>
        <li>
          <strong>Notice period:</strong> Agree on how much advance notice either
          side will give if circumstances change.
        </li>
      </ol>
      <p>
        <em>
          Note: This article is general informational guidance, not legal advice.
          For specific labour disputes or formal contract questions, consult MIFOTRA
          or a qualified legal advisor in Rwanda.
        </em>
      </p>

      <h2>Why transparency protects both sides</h2>
      <p>
        When employers clearly state expectations and pay on time, workers stay
        longer and take pride in their work. When workers present verified
        profiles, real skills, and fair availability, households can hire with
        confidence instead of guessing from random phone numbers. You can also
        explore local hiring norms in guides like KigaliStays&rsquo; overview of
        house help in Kigali.
      </p>

      <h2>Frequently asked questions</h2>
      <h3>Is there a legally fixed monthly salary for housekeepers in Kigali?</h3>
      <p>
        Under Article 68 of Law No. 66/2018, minimum wages are set by a ministerial
        order. No minimum-wage order has been adopted yet, so salaries are in
        practice negotiated between employer and worker based on duties, schedule,
        and experience. Check with MIFOTRA for any applicable ministerial order.
      </p>
      <h3>Should we use a written agreement for a domestic worker?</h3>
      <p>
        Yes. A short written summary&mdash;or clear terms confirmed via in-app
        messages&mdash;helps both sides remember agreed duties, pay dates, and rest
        days.
      </p>
      <h3>How can I find verified domestic workers or jobs in Kigali?</h3>
      <p>
        On Huza.app, households can browse verified workers and post jobs for
        free, while workers can create a profile showcasing their skills and
        availability.
      </p>

      <h2>Ready to hire or find work with confidence?</h2>
      <p>
        Join households and skilled workers across Kigali on Huza.app&mdash;free
        to sign up, browse verified profiles, and communicate safely in-app. Read
        how we protect your information in our Privacy Policy.
      </p>
      <p>
        <a href={APP} rel="noopener">
          Open Huza.app (Free to Join) &rarr;
        </a>
      </p>
    </>
  );
}
