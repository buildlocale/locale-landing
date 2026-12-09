"use client";

import { useEffect, useState } from "react";

// Floating button on phones. Hides while the form is on screen so it never covers it.
export function StickyCta() {
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const form = document.getElementById("contact");
    if (!form || !("IntersectionObserver" in window)) return;
    const obs = new IntersectionObserver(([entry]) => setHidden(entry.isIntersecting), { threshold: 0.05 });
    obs.observe(form);
    return () => obs.disconnect();
  }, []);

  return (
    <a className={`sticky-cta${hidden ? " is-hidden" : ""}`} href="#contact">
      Get my free plan
    </a>
  );
}
