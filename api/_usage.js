// Counts MCP tool calls per day, tool and prompt type. Where they go is set by the host: on Cloudflare,
// cloudflare/worker.js writes them to D1 (see cloudflare/counters.js); under plain Node nothing is kept.
// Nothing about the caller or the query is recorded. Counting never delays or breaks a tool call:
// it runs after the response through waitUntil, and every failure is ignored.
import { waitUntil } from '@vercel/functions';

let sink = null;

/** Set where calls are recorded: `record(tool, kind, zero)` returns a promise. */
export function useUsage(record) {
  sink = record;
}

/** Record one call of `tool`; `kind` is the prompt type asked for, `zero` marks a search with no results. */
export function recordUsage(tool, kind = '', zero = false) {
  if (!sink || process.env.MCP_USAGE === 'off') return;
  let sent;
  try {
    sent = Promise.resolve(sink(tool, kind || '', zero)).catch(() => {});
  } catch {
    return;
  }
  try {
    waitUntil(sent);
  } catch {
    // No request context; the write still runs on its own.
  }
}
