"use client";

import { useEffect, useState } from "react";
import { LocaleWordmark } from "@/components/Logo";

// Top bar stays out of the way during the scroll story, then slides in once it ends.
export function TopBar({ phone, tel, hideDuringStory }: { phone: string; tel: string; hideDuringStory: boolean }) {
  const [shown, setShown] = useState(!hideDuringStory);

  useEffect(() => {
    if (!hideDuringStory) return;
    const onScroll = () => {
      const story = document.querySelector<HTMLElement>(".story");
      if (!story) return setShown(true);
      const end = story.offsetTop + story.offsetHeight - window.innerHeight * 0.75;
      setShown(window.scrollY > end);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [hideDuringStory]);

  return (
    <header className={`topbar${shown ? " is-shown" : ""}`}>
      <div className="nav wrap">
        <a href="#start" className="nav-home" aria-label="Locale">
          <LocaleWordmark className="nav-logo" />
        </a>
        <nav className="nav-links" aria-label="Sections">
          <a href="#services">Services</a>
          <a href="#how">How it works</a>
          <a href="#faq">FAQ</a>
          <a href="https://buildlocale.com" target="_blank" rel="noopener">Our website</a>
        </nav>
        <a className="nav-phone" href={tel}>{phone}</a>
      </div>
    </header>
  );
}
