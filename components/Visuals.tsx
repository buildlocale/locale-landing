import { LocalePin } from "./Logo";

/* Hero: a small neighborhood map. Local businesses get pinned and the good stuff pops up. */
const SPOTS = [
  { label: "Barbershop", x: 18, y: 30, delay: 0.1 },
  { label: "HVAC", x: 64, y: 20, delay: 0.35 },
  { label: "Bakery", x: 40, y: 58, delay: 0.6 },
  { label: "Salon", x: 78, y: 62, delay: 0.85 },
];

export function HeroMap() {
  return (
    <div className="map" aria-hidden="true">
      <svg className="map-streets" viewBox="0 0 400 300" preserveAspectRatio="none">
        <rect width="400" height="300" fill="#eef0fb" />
        <path d="M-10 90 C 90 80, 170 120, 410 70" stroke="#fff" strokeWidth="16" fill="none" />
        <path d="M-10 210 C 120 230, 250 180, 410 230" stroke="#fff" strokeWidth="12" fill="none" />
        <path d="M120 -10 C 110 100, 150 200, 130 310" stroke="#fff" strokeWidth="12" fill="none" />
        <path d="M290 -10 C 300 90, 260 200, 300 310" stroke="#fff" strokeWidth="16" fill="none" />
        <rect x="170" y="120" width="70" height="44" rx="10" fill="#dfe8d8" />
        <rect x="20" y="236" width="60" height="40" rx="10" fill="#dfe8d8" />
      </svg>

      {SPOTS.map((s) => (
        <div key={s.label} className="map-spot" style={{ left: `${s.x}%`, top: `${s.y}%`, animationDelay: `${s.delay}s` }}>
          <LocalePin className="map-pin" />
          <span className="map-label">{s.label}</span>
        </div>
      ))}

      <div className="chip chip-call">
        <span className="chip-dot" /> New call from Maps
      </div>
      <div className="chip chip-review">
        <span className="stars">★★★★★</span> &ldquo;Best cut in town&rdquo;
      </div>
      <div className="chip chip-booked">Booked: Thu 2:30pm</div>
    </div>
  );
}

/* Service visuals. Plain mockups of what the client actually gets. */

export function ReelVisual() {
  return (
    <div className="v-phone" aria-hidden="true">
      <div className="v-reel">
        <div className="v-reel-play" />
        <div className="v-reel-cap">Fresh fade in 20 min ✂️</div>
        <div className="v-reel-side">
          <span>♥</span>
          <span>💬</span>
          <span>↗</span>
        </div>
      </div>
    </div>
  );
}

export function GridVisual() {
  const tiles = ["#2a3fd6", "#f2c14e", "#1d1d1f", "#e8ebfc", "#7d8ff0", "#2a3fd6", "#f6d9a8", "#1d1d1f", "#c9d0f7"];
  return (
    <div className="v-profile" aria-hidden="true">
      <div className="v-profile-head">
        <div className="v-avatar" />
        <div>
          <div className="v-line v-line-strong" />
          <div className="v-line" />
        </div>
      </div>
      <div className="v-grid">
        {tiles.map((c, i) => (
          <div key={i} style={{ background: c }} />
        ))}
      </div>
    </div>
  );
}

export function ReviewsVisual() {
  return (
    <div className="v-gbp" aria-hidden="true">
      <div className="v-gbp-title">Your Business</div>
      <div className="v-gbp-rating">
        <span className="stars">★★★★★</span> <span className="v-muted">Reviews</span>
      </div>
      <div className="v-gbp-actions">
        <span>Call</span>
        <span>Directions</span>
        <span>Website</span>
      </div>
      <div className="v-review">
        <span className="stars">★★★★★</span>
        <p>&ldquo;Showed up on time and fixed it fast.&rdquo;</p>
        <div className="v-reply">Owner replied: Thanks, see you next time!</div>
      </div>
    </div>
  );
}

export function WebsiteVisual() {
  return (
    <div className="v-browser" aria-hidden="true">
      <div className="v-browser-bar">
        <i />
        <i />
        <i />
        <span>yourbusiness.com</span>
      </div>
      <div className="v-site">
        <div className="v-site-hero">
          <div className="v-line v-line-strong" />
          <div className="v-line" />
          <div className="v-site-btns">
            <span className="v-btn">Call now</span>
            <span className="v-btn v-btn-ghost">Book online</span>
          </div>
        </div>
        <div className="v-site-cols">
          <div />
          <div />
          <div />
        </div>
      </div>
    </div>
  );
}

export function AdsVisual() {
  return (
    <div className="v-ad" aria-hidden="true">
      <div className="v-ad-head">
        <div className="v-avatar v-avatar-sm" />
        <div>
          <strong>Your Business</strong>
          <span className="v-muted">Sponsored · Near you</span>
        </div>
      </div>
      <div className="v-ad-media">
        <span>This week only: free estimate</span>
      </div>
      <div className="v-ad-cta">
        <span>Book now</span>
      </div>
    </div>
  );
}

export function ReceptionVisual() {
  return (
    <div className="v-sms" aria-hidden="true">
      <div className="v-sms-missed">Missed call · 4:12pm</div>
      <div className="v-bubble v-bubble-us">Sorry we missed you! What can we help with? Reply here or book a time.</div>
      <div className="v-bubble v-bubble-them">AC stopped working. Can someone come today?</div>
      <div className="v-bubble v-bubble-us">Yes, we can do 5pm. Want it?</div>
    </div>
  );
}
