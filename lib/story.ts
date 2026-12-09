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
      body: "Locale is consulting for local businesses. Scroll to see what changes when we step in.",
      callouts: [] as string[],
      cards: [] as StoryCard[],
    },
    {
      label: "Content",
      word: "Seen.",
      title: "We make you worth watching.",
      body: "We come to your shop and turn your work into photos and short videos people actually stop for.",
      callouts: ["Photos and short videos", "Social media"],
      cards: [
        { icon: "play", title: "New Reel posted", sub: "Shot on site this week", pos: "a" },
        { icon: "heart", title: "People are watching", sub: "Likes, shares, and new followers", pos: "b" },
      ] as StoryCard[],
    },
    {
      label: "Website",
      word: "Built.",
      title: "We build your website.",
      body: "A fast, phone-first site that makes it easy to call, book, and buy from you.",
      callouts: ["Websites", "Online booking", "Local SEO"],
      cards: [
        { icon: "globe", title: "yourshop.com", sub: "Call, book, or order in one tap", pos: "a" },
        { icon: "bolt", title: "Built for phones", sub: "Fast to load, easy to use", pos: "b" },
      ] as StoryCard[],
    },
    {
      label: "Customers",
      word: "Busy.",
      title: "And the customers come.",
      body: "You show up where people look, reviews pile up, and your phone starts ringing.",
      callouts: ["Google and reviews", "Paid ads", "Call answering"],
      cards: [
        { icon: "star", title: "New 5-star review", sub: "“Found them on Google, so glad I did.”", pos: "a" },
        { icon: "phone", title: "Incoming call", sub: "New customer", pos: "b" },
        { icon: "calendar", title: "New booking", sub: "Saturday, 2:30 PM", pos: "c" },
      ] as StoryCard[],
    },
  ],
};
