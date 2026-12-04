// Copy counter. Counts live in Cloudflare D1 behind the Worker route /api/copies (cloudflare/counters.js):
// GET ?k=<id> reads one prompt, GET with no key reads the total, POST {"k": id} adds one.
export const COUNTER = {
  url: '/api/copies',
  /** A prompt shows its count only from this many copies, so new prompts do not read "copied 0 times". */
  minShown: 5,
};
