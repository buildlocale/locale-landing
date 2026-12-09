import { LeadForm } from "./LeadForm";
import { StickyCta } from "./StickyCta";
import { LocalePin, LocaleWordmark } from "@/components/Logo";
import {
  AdsVisual,
  GridVisual,
  HeroMap,
  ReceptionVisual,
  ReelVisual,
  ReviewsVisual,
  WebsiteVisual,
} from "@/components/Visuals";

const PHONE = "(617) 892-1789";
const EMAIL = "zach@buildlocale.com";

const SERVICES = [
  {
    title: "Photos and short videos",
    body: "We come to your shop, shoot for up to two hours, and turn it into videos and photos made for Reels and TikTok.",
    gets: ["On-site shoot sessions", "Edited short videos with captions", "Photos for posts and your website"],
    Visual: ReelVisual,
  },
  {
    title: "Social media",
    body: "Your pages stay active and on schedule. We post, answer comments, and keep your profile looking right.",
    gets: ["A steady posting schedule", "Comment replies", "Profile setup and cleanup"],
    Visual: GridVisual,
  },
  {
    title: "Google profile and reviews",
    body: "When someone searches near you, your profile shows up complete. Happy customers get an easy way to leave a review.",
    gets: ["Google profile posts, photos, and hours", "Review link and QR code", "Replies to every review", "Yelp, Apple Maps, and Bing listings"],
    Visual: ReviewsVisual,
  },
  {
    title: "Websites",
    body: "Fast, clean sites built to get calls and bookings. Or we fix up the one you already have.",
    gets: ["Built for phones first", "Tap to call and book online", "Local SEO basics"],
    Visual: WebsiteVisual,
  },
  {
    title: "Paid ads",
    body: "Meta and Google ads aimed at people near you. Your ad budget goes straight to the platform. We set up, run, and watch the campaigns.",
    gets: ["Ad account and tracking setup", "Ongoing tuning", "Monthly report and check-in call"],
    Visual: AdsVisual,
  },
  {
    title: "Never miss a call",
    body: "Locale Reception texts back every missed call right away, and AI answering picks up when you can't.",
    gets: ["Missed-call text back", "AI call answering", "Cheaper when it's part of a marketing plan"],
    Visual: ReceptionVisual,
  },
];

const STEPS = [
  { title: "Tell us what you need", body: "Fill out the form below. Takes about a minute." },
  { title: "We reach out", body: "One of us calls or texts you within one business day to learn about your business." },
  { title: "You get a custom plan", body: "Within 24 hours of that call: exactly what we'd do each month and what it costs." },
];

const FAQ = [
  { q: "Do you sell packages?", a: "No. Every plan is built around your business, so you only pay for what you need. Plans start at $750 a month." },
  { q: "Is ad spend included?", a: "No. Ad money goes straight from your card to Meta or Google. We charge for running the ads." },
  { q: "Do I own my content and accounts?", a: "Yes. Your pages, your photos, your videos, your website. Always." },
  { q: "What if I already have a website?", a: "That's fine. We can work with it, fix it up, or leave it alone." },
  { q: "How long is the commitment?", a: "Six months to start, since marketing takes a couple of months to build. After that it's month to month." },
];

export default function Home() {
  return (
    <main>
      <header className="nav">
        <LocaleWordmark className="nav-logo" />
        <div className="nav-right">
          <a className="nav-phone" href={`tel:${PHONE.replace(/\D/g, "")}`}>{PHONE}</a>
          <a className="btn btn-small" href="#contact">Get my free plan</a>
        </div>
      </header>

      <section className="hero">
        <div className="hero-copy">
          <h1>Get found by the people down the street.</h1>
          <p className="hero-sub">
            Locale handles marketing for local businesses. We shoot your content, run your socials and ads, keep your
            Google profile sharp, build your site, and make sure no call slips through.
          </p>
          <div className="hero-ctas">
            <a className="btn" href="#contact">Get my free plan</a>
            <a className="btn btn-ghost" href="#services">See what we do</a>
          </div>
          <p className="fine">Free to ask. We reach out within one business day.</p>
        </div>
        <HeroMap />
      </section>

      <section className="services" id="services">
        <div className="section-head">
          <h2>What we provide</h2>
          <p>Pick what your business needs. We handle the rest.</p>
        </div>

        {SERVICES.map(({ title, body, gets, Visual }, i) => (
          <article className={`service${i % 2 ? " service-flip" : ""}`} key={title}>
            <div className="service-visual">
              <Visual />
            </div>
            <div className="service-copy">
              <h3>{title}</h3>
              <p>{body}</p>
              <ul>
                {gets.map((g) => (
                  <li key={g}>
                    <LocalePin className="li-pin" />
                    {g}
                  </li>
                ))}
              </ul>
            </div>
          </article>
        ))}

        <p className="also">
          Also available: local SEO, blog and service-area pages, email and text campaigns, and a monthly report with a
          check-in call.
        </p>
      </section>

      <section className="plan-band">
        <div>
          <h2>Custom plans, not packages.</h2>
          <p>
            A barbershop and an HVAC company need different things. You pay for your list and nothing else. Plans start
            at $750 a month.
          </p>
        </div>
        <a className="btn btn-light" href="#contact">Get my free plan</a>
      </section>

      <section className="steps-wrap">
        <div className="section-head">
          <h2>How it works</h2>
        </div>
        <ol className="steps">
          {STEPS.map((s, i) => (
            <li key={s.title}>
              <span className="num">{i + 1}</span>
              <h3>{s.title}</h3>
              <p>{s.body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="contact" id="contact">
        <div className="section-head">
          <h2>What are you looking for?</h2>
          <p>Tell us a little about your business and we&apos;ll reach out within one business day.</p>
        </div>
        <LeadForm />
      </section>

      <section className="faq">
        <div className="section-head">
          <h2>Questions</h2>
        </div>
        {FAQ.map((f) => (
          <details key={f.q}>
            <summary>{f.q}</summary>
            <p>{f.a}</p>
          </details>
        ))}
      </section>

      <footer className="footer">
        <LocaleWordmark light className="footer-logo" />
        <p>Marketing for local businesses. Based in Boston, MA.</p>
        <p>
          <a href={`tel:${PHONE.replace(/\D/g, "")}`}>{PHONE}</a>
          <br />
          <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
        </p>
      </footer>

      <StickyCta />
    </main>
  );
}
