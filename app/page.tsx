import { LeadForm } from "./LeadForm";
import { StickyCta } from "./StickyCta";
import { SmoothScroll } from "./SmoothScroll";
import { TopBar } from "./TopBar";
import { ScrollStory } from "./ScrollStory";
import { STORY } from "@/lib/story";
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
  { title: "Tell us what you need", body: "Answer a few quick questions. It takes about a minute." },
  { title: "Quick call", body: "We reach out within one business day to learn about your business." },
  { title: "Your custom plan", body: "Within 24 hours of the call: what we'd do each month and what it costs." },
];

const FAQ = [
  { q: "What does it cost?", a: "Every client gets a custom quote based on what their business needs, so you only pay for what helps. Plans start at $750 a month. Ad spend is separate and goes straight to Meta or Google." },
  { q: "What kinds of businesses do you work with?", a: "Local businesses that serve their area: barbershops, salons, restaurants, contractors, HVAC, cleaners, clinics, shops, and more. If your customers are nearby, we can help." },
  { q: "Do you only work in Boston?", a: "No. We're based in Boston, but we work with local businesses wherever they are." },
  { q: "What happens on the first call?", a: "It's a quick 20 to 30 minute conversation about your business, your customers, and what you want more of. No pressure and no commitment. You get a custom plan within 24 hours after." },
  { q: "How soon will I see results?", a: "Some things improve right away, like a cleaned up Google profile and steady posting. More calls and bookings usually build over the first couple of months. We'll be honest with you about what to expect." },
  { q: "How long is the commitment?", a: "Six months to start, since results take a couple of months to build. After that it's month to month." },
  { q: "Can I change my plan later?", a: "Yes. You can start small and add or drop services as your business grows." },
  { q: "Do I need to be on camera?", a: "No. We can shoot your work, your space, and your team. If you want to be on camera, great, but it's up to you." },
  { q: "What if I already have a website?", a: "That's fine. We can work with it, improve it, or build a new one if it's holding you back." },
  { q: "Do I own my content and accounts?", a: "Yes. Your pages, photos, videos, and website are all yours. We're just here to help you scale." },
  { q: "How does payment work?", a: "When you sign, you pay the setup fee and your first month. After that you're billed monthly." },
];

export default function Home() {
  const tel = `tel:${PHONE.replace(/\D/g, "")}`;
  return (
    <main>
      <TopBar phone={PHONE} tel={tel} hideDuringStory={STORY.enabled} />

      {STORY.enabled && <ScrollStory />}

      <section className={`hero wrap${STORY.enabled ? " after-story" : ""}`} id="start">
        {STORY.enabled ? (
          <h2 className="hero-title">Ready to be the next busy shop?</h2>
        ) : (
          <h1 className="hero-title">Consulting for local businesses.</h1>
        )}
        <p className="lead">
          We help local businesses get found and win more customers, with content, social, Google, websites, and ads
          handled by one team. Answer a few quick questions and we&apos;ll build a plan around your business.
        </p>
        <ul className="points">
          <li><LocalePin className="pt-pin" />Custom quotes based on your needs</li>
          <li><LocalePin className="pt-pin" />We reply within one business day</li>
          <li><LocalePin className="pt-pin" />You own everything. We&apos;re here to help you scale.</li>
        </ul>
        <div className="hero-form" id="contact">
          <LeadForm />
        </div>
        <a className="scroll-cue" href="#services">
          See our services
          <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 6l5 5 5-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </a>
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
          <h2>Common questions</h2>
          <p>Don&apos;t see yours? Call us at {PHONE}.</p>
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

      <section className="block wrap" id="more">
        <div className="block-head">
          <h2>Want to learn more?</h2>
          <p>See our work, our team, and everything we do on our main site.</p>
          <a className="btn" href="https://buildlocale.com" target="_blank" rel="noopener" style={{ marginTop: 20 }}>
            Visit buildlocale.com
          </a>
        </div>
      </section>

      <footer className="footer">
        <div className="wrap footer-inner">
          <LocaleWordmark className="footer-logo" />
          <span>Based in Boston, MA &nbsp;/&nbsp; <a href="https://buildlocale.com" target="_blank" rel="noopener">buildlocale.com</a></span>
          <span>
            <a href={tel}>{PHONE}</a> &nbsp;/&nbsp; <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
          </span>
        </div>
      </footer>

      <StickyCta />
      <SmoothScroll />
    </main>
  );
}
