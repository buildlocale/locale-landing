// Scroll story: one video of the shop's transformation, scrubbed by scroll.
// Files live in public/story. bg matches the video background so the edges blend in.
export type StoryCard = { icon: "play" | "heart" | "globe" | "bolt" | "star" | "phone" | "calendar"; title: string; sub: string; pos: string };

export const STORY = {
  enabled: true,
  bg: "#ecebf7",
  desktop: { video: "/story/story-desktop.mp4", poster: "/story/story-desktop.jpg" },
  mobile: { video: "/story/story-mobile.mp4", poster: "/story/story-mobile.jpg" },
  stages: [
    {
      label: "Hidden",
      word: "Hidden.",
      title: "Great local businesses stay hidden.",
      pains: ["Nobody finds you on Google", "Your socials haven't posted in months"],
      fix: "Locale is consulting for local businesses. Here's how we fix it.",
      callouts: [] as string[],
      cards: [] as StoryCard[],
    },
    {
      label: "Content",
      word: "Seen.",
      title: "Posting feels like a second job.",
      pains: ["Phone photos don't stop the scroll", "No time to film, edit, and post"],
      fix: "We shoot at your shop and post photos and short videos for you every week.",
      callouts: ["Photos and short videos", "Social media"],
      cards: [
        { icon: "play", title: "New Reel posted", sub: "Shot on site this week", pos: "a" },
        { icon: "heart", title: "People are watching", sub: "Likes, shares, and new followers", pos: "b" },
      ] as StoryCard[],
    },
    {
      label: "Website",
      word: "Built.",
      title: "Your website is losing you customers.",
      pains: ["Slow, outdated, or no site at all", "People can't call or book in one tap"],
      fix: "We build a fast, phone-first site that turns visits into calls and bookings.",
      callouts: ["Websites", "Online booking", "Local SEO"],
      cards: [
        { icon: "globe", title: "yourshop.com", sub: "Call, book, or order in one tap", pos: "a" },
        { icon: "bolt", title: "Built for phones", sub: "Fast to load, easy to use", pos: "b" },
      ] as StoryCard[],
    },
    {
      label: "Customers",
      word: "Busy.",
      title: "Customers are going to someone else.",
      pains: ["Missed calls go straight to competitors", "Too few reviews, so people pick the other guy"],
      fix: "We get you found on Google, grow your reviews, run local ads, and answer every call.",
      callouts: ["Google and reviews", "Paid ads", "Call answering"],
      cards: [
        { icon: "star", title: "New 5-star review", sub: "“Found them on Google, so glad I did.”", pos: "a" },
        { icon: "phone", title: "Incoming call", sub: "New customer", pos: "b" },
        { icon: "calendar", title: "New booking", sub: "Saturday, 2:30 PM", pos: "c" },
      ] as StoryCard[],
    },
  ],
};
