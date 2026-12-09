import { LeadForm } from "./LeadForm";
import { StickyCta } from "./StickyCta";
import { LocalePin, LocaleWordmark } from "@/components/Logo";

const PHONE = "(617) 892-1789";
const EMAIL = "zach@buildlocale.com";

const SERVICES = [
  { title: "Photos and short videos", body: "On-site shoots turned into edited videos and photos for Reels, TikTok, and your site." },
  { title: "Social media", body: "Consistent posting, comment replies, and profiles that look the part." },
  { title: "Google profile and reviews", body: "A complete Google profile, an easy review link, and replies to every review." },
  { title: "Websites", body: "Fast, phone-first sites built to get calls and bookings. Or we improve yours." },
  { title: "Paid ads", body: "Meta and Google campaigns aimed at your area. Your ad budget goes straight to the platform." },
  { title: "Call answering", body: "Missed calls get an instant text back, and AI answering picks up when you can't." },
];

const STEPS = [
  { title: "Tell us what you need", body: "Fill out the short form. It takes about a minute." },
  { title: "Quick call", body: "We reach out within one business day to learn about your business." },
  { title: "Your custom plan", body: "Within 24 hours of the call: what we'd do each month and what it costs." },
];

const FAQ = [
  { q: "What does it cost?", a: "Every client gets a custom quote based on what their business needs, so you only pay for what helps. Plans start at $750 a month. Ad spend is separate and goes straight to Meta or Google." },
  { q: "How long is the commitment?", a: "Six months to start, since results take a couple of months to build. After that it's month to month." },
  { q: "Do I own my content and accounts?", a: "Yes. Your pages, photos, videos, and website are all yours. We're just here to help you scale." },
];

export default function Home() {
  const tel = `tel:${PHONE.replace(/\D/g, "")}`;
  return (
    <main>
      <header className="nav wrap">
        <LocaleWordmark className="nav-logo" />
        <nav className="nav-links" aria-label="Sections">
          <a href="#services">Services</a>
          <a href="#how">How it works</a>
          <a href="#faq">FAQ</a>
        </nav>
        <a className="nav-phone" href={tel}>{PHONE}</a>
      </header>

      <section className="hero wrap">
        <div className="hero-copy">
          <h1>Consulting for local businesses.</h1>
          <p className="lead">
            We help local businesses get found and win more customers, with content, social, Google, websites, and ads
            handled by one team. Tell us what you need and we&apos;ll build a plan around your business.
          </p>
          <ul className="points">
            <li><LocalePin className="pt-pin" />Custom quotes based on what your business needs</li>
            <li><LocalePin className="pt-pin" />We reply within one business day</li>
            <li><LocalePin className="pt-pin" />You own everything. We&apos;re just here to help you scale.</li>
          </ul>
          <a className="scroll-cue" href="#services">
            See our services
            <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 6l5 5 5-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </a>
        </div>
        <div className="hero-form" id="contact">
          <h2>Get your free plan</h2>
          <LeadForm />
        </div>
      </section>

      <section className="block wrap" id="services">
        <div className="block-head">
          <h2>Our services</h2>
          <p>Pick what your business needs. Every plan is built from these.</p>
        </div>
        <div className="services">
          {SERVICES.map((s) => (
            <div className="service" key={s.title}>
              <LocalePin className="service-pin" />
              <h3>{s.title}</h3>
              <p>{s.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="block wrap" id="how">
        <div className="block-head">
          <h2>How it works</h2>
        </div>
        <ol className="steps">
          {STEPS.map((s, i) => (
            <li key={s.title}>
              <span className="num">{i + 1}</span>
              <div>
                <h3>{s.title}</h3>
                <p>{s.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="block wrap" id="faq">
        <div className="block-head">
          <h2>Questions</h2>
        </div>
        <div className="faq">
          {FAQ.map((f) => (
            <details key={f.q}>
              <summary>{f.q}</summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      <footer className="footer">
        <div className="wrap footer-inner">
          <LocaleWordmark className="footer-logo" />
          <span>Based in Boston, MA</span>
          <span>
            <a href={tel}>{PHONE}</a> &nbsp;/&nbsp; <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
          </span>
        </div>
      </footer>

      <StickyCta />
    </main>
  );
}
