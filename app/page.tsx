import { LeadForm } from "./LeadForm";
import { StickyCta } from "./StickyCta";

const PHONE = "(617) 892-1789";
const EMAIL = "zach@buildlocale.com";

const WHAT_WE_DO = [
  { title: "Photos and short videos", body: "We come to you, shoot, and turn it into posts people actually watch." },
  { title: "Social media", body: "Your pages stay active, on schedule, with comments answered." },
  { title: "Google and reviews", body: "A full Google profile and a simple way to get more good reviews." },
  { title: "Websites", body: "Fast, clean sites that make it easy to call or book you." },
  { title: "Ads", body: "Meta and Google ads set up and watched, with your budget going straight to the platform." },
  { title: "Never miss a call", body: "Missed-call text back and AI answering so leads don't slip away." },
];

const STEPS = [
  { n: "1", title: "Tell us what you need", body: "Fill out the short form. Takes a minute." },
  { n: "2", title: "We reach out", body: "One of us calls or texts you to learn about your business." },
  { n: "3", title: "You get a custom plan", body: "Only the things your business needs. Nothing extra." },
];

const FAQ = [
  { q: "Is this a package?", a: "No. Every plan is built around your business, so you only pay for what you need. Plans start at $750 a month." },
  { q: "Is ad spend included?", a: "No. Ad money goes straight from your card to Meta or Google. We charge for running the ads." },
  { q: "Do I own my content and accounts?", a: "Yes. Your pages, your photos, your videos. Always." },
  { q: "What if I already have a website?", a: "That's fine. We can work with it, fix it up, or leave it alone." },
];

export default function Home() {
  return (
    <main>
      <header className="nav">
        <span className="logo">Locale</span>
        <a className="btn btn-small" href="#contact">Get in touch</a>
      </header>

      <section className="hero">
        <p className="eyebrow">Built for local</p>
        <h1>
          Get found. Get more <span className="accent">customers.</span>
        </h1>
        <p className="sub">
          We handle the marketing for local businesses: content, social, Google, websites, and ads.
          Tell us what you need and we&apos;ll reach out with a plan built for you.
        </p>
        <a className="btn" href="#contact">Get my free plan</a>
        <p className="fine">Free. No pressure. Takes a minute.</p>
      </section>

      <section className="section">
        <h2>How it works</h2>
        <div className="steps">
          {STEPS.map((s) => (
            <div className="step" key={s.n}>
              <span className="num">{s.n}</span>
              <h3>{s.title}</h3>
              <p>{s.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="section contact" id="contact">
        <h2>What are you looking for?</h2>
        <p className="muted">We&apos;ll reach out within one business day.</p>
        <LeadForm />
      </section>

      <section className="section">
        <h2>What we do</h2>
        <div className="grid">
          {WHAT_WE_DO.map((item) => (
            <div className="card" key={item.title}>
              <h3>{item.title}</h3>
              <p>{item.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="section faq">
        <h2>Questions</h2>
        {FAQ.map((f) => (
          <details key={f.q}>
            <summary>{f.q}</summary>
            <p>{f.a}</p>
          </details>
        ))}
      </section>

      <footer className="footer">
        <span className="logo">Locale</span>
        <span>
          <a href={`tel:${PHONE.replace(/\D/g, "")}`}>{PHONE}</a> · <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
        </span>
        <span className="muted">Based in Boston, MA</span>
      </footer>

      <StickyCta />
    </main>
  );
}
