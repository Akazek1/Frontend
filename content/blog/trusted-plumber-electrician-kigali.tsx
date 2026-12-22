import { APP_CONFIG } from "@/constant/app.config";
import type { BlogPost } from "./types";

const APP = APP_CONFIG.appUrl;

export const meta: BlogPost["meta"] = {
  slug: "trusted-plumber-electrician-kigali",
  locale: "en",
  title: "How to Find a Trusted Plumber or Electrician in Kigali",
  description:
    "Need a reliable plumber or electrician in Gasabo, Kicukiro, or Nyarugenge? Use this 4-point safety checklist before hiring and book verified pros on Huza.app.",
  keywords: [
    "emergency plumber electrician Kigali",
    "trusted plumber Kigali",
    "verified electrician Kigali",
  ],
  publishedAt: "2026-12-22",
  status: "published",
  reviewNote:
    "Copy from the Huza.app Developer & Blog Content Spec (Dec 2026). Before publishing, verify the product claims against the app: ID verification, 'free to join / post a job', and the 'Repairs & Technical' category.",
  heroImage: "/blog/plumber-electrician-kigali-hero.webp",
  heroImageAlt:
    "Verified plumber inspecting kitchen plumbing in a modern Kigali home",
};

export function Body() {
  return (
    <>
      <p>
        When a water pipe bursts or a circuit breaker keeps tripping, it is
        tempting to call the first number forwarded in a WhatsApp group. The
        problem is that random contacts come with real risks: no identity
        verification, surprise prices after the work starts, and no way to check
        past reviews if something goes wrong.
      </p>
      <p>
        Whether you live in Gasabo (Kimironko, Remera, Kacyiru, Gacuriro),
        Kicukiro (Kicukiro Centre, Niboye, Kanombe), or Nyarugenge (Nyamirambo,
        Kigali City Centre, Biryogo), here is a simple 4-point checklist to find
        safe, reliable repair help fast.
      </p>
      {/* eslint-disable-next-line @next/next/no-img-element -- static asset */}
      <img
        src="/blog/kigali-technician-safety-checklist.webp"
        alt="Four-step safety checklist before hiring a plumber or electrician in Kigali"
        width={1080}
        height={720}
        loading="lazy"
        className="my-8 w-full rounded-2xl ring-1 ring-black/5"
      />

      <h2>4 checks to make before letting a technician into your home</h2>
      <ol>
        <li>
          <strong>Check identity verification:</strong> Only invite technicians
          whose ID has been confirmed&mdash;not an anonymous phone number with no
          profile.
        </li>
        <li>
          <strong>Ask for the scope and price upfront:</strong> Before work
          begins, describe the issue clearly (send a photo if possible) and agree
          on the labour fee separately from replacement parts.
        </li>
        <li>
          <strong>Read real client feedback:</strong> Reviews from previous
          households tell you far more about punctuality, cleanliness, and
          honesty than a forwarded recommendation alone.
        </li>
        <li>
          <strong>Keep communication recorded:</strong> Chatting inside an app
          keeps your agreed price, arrival time, and work notes in one place for
          both sides.
        </li>
      </ol>

      <h2>Common home repairs Kigali households book most</h2>
      <ul>
        <li>
          <strong>Plumbing:</strong> Fixing leaking kitchen or bathroom taps,
          unclogging drains, repairing water heaters, and checking water tank
          connections.
        </li>
        <li>
          <strong>Electrical work:</strong> Troubleshooting sudden power outages,
          replacing faulty sockets or switches, fixing tripping breakers, and safe
          light fixture installation.
        </li>
        <li>
          <strong>General repairs &amp; carpentry:</strong> Door locks, cabinets,
          shelves, and small home maintenance tasks.
        </li>
      </ul>
      <p>
        <em>
          Safety reminder: For major electrical installations or gas work, always
          ask for a qualified, certified technician and turn off the main power
          breaker or water valve while waiting.
        </em>
      </p>

      <h2>Why Huza.app beats random WhatsApp searches</h2>
      <p>
        On Huza.app, you can browse service providers under Repairs &amp;
        Technical, compare profiles and reviews, and connect directly in-app
        without oversharing personal details. It is free to join and built
        specifically for Kigali and Rwanda&mdash;available in both English and
        Ikinyarwanda.
      </p>

      <h2>Frequently asked questions</h2>
      <h3>Which Kigali districts does Huza.app cover?</h3>
      <p>
        Huza.app serves households and workers across Gasabo, Kicukiro, and
        Nyarugenge, with plans to expand across Rwanda.
      </p>
      <h3>Is it free to post a repair job on Huza.app?</h3>
      <p>
        Yes. Joining, browsing verified providers, and posting a job are free on
        Huza.app.
      </p>
      <h3>How should I pay for plumbing or electrical repairs?</h3>
      <p>
        Always confirm the labour cost and any materials upfront before work
        begins, and keep receipts for replacement parts.
      </p>

      <p>
        <a href={APP} rel="noopener">
          Find Verified Technicians on Huza.app &rarr;
        </a>
      </p>
    </>
  );
}
