// Scroll story: one video of the shop's transformation, scrubbed by scroll.
// Videos live in public/story. bg matches the video background so the edges blend in.
export const STORY = {
  enabled: true,
  bg: "#eeecf5",
  desktop: "/story/story-desktop.mp4",
  mobile: "/story/story-mobile.mp4",
  stages: [
    {
      title: "Consulting for local businesses.",
      body: "Great businesses stay hidden all the time. Scroll to see what changes when Locale steps in.",
      callouts: [] as string[],
    },
    {
      title: "We make you worth watching.",
      body: "We come to your shop and turn your work into photos and short videos people actually stop for.",
      callouts: ["Photos and short videos", "Social media"],
    },
    {
      title: "We build your website.",
      body: "A fast, phone-first site that makes it easy to call, book, and buy from you.",
      callouts: ["Websites", "Online booking", "Local SEO"],
    },
    {
      title: "And the customers come.",
      body: "You show up where people look, reviews pile up, and your phone starts ringing.",
      callouts: ["Google and reviews", "Paid ads", "Call answering"],
    },
  ],
};
