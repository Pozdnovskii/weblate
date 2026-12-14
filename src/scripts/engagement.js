// Umami counts a visit's time from its first event to its last, so the last
// page counts as 0s. When a page is left (another page, a hidden tab), send
// the time it was visible and how far down it was read; the first scroll
// marks a non-bounce. Runs once: ClientRouter keeps it across navigations.
const track = (name, data) => window.umami?.track(name, data);
let since = Date.now();
let depth = 0;

const measure = () =>
  (depth = Math.max(depth, Math.round(((scrollY + innerHeight) / document.documentElement.scrollHeight) * 100)));

// Before the next page's URL is pushed, so Umami files it under the old one.
const send = () => {
  measure();
  const seconds = Math.round((Date.now() - since) / 1000);
  if (seconds) track("engaged-time", { seconds, scroll: depth });
};

addEventListener("scroll", () => track("scroll"), { passive: true, once: true });
addEventListener("scroll", measure, { passive: true });
document.addEventListener("visibilitychange", () => (document.hidden ? send() : (since = Date.now())));
document.addEventListener("astro:before-preparation", send);
document.addEventListener("astro:after-swap", () => {
  since = Date.now();
  depth = 0;
});
