# Security policy

## Reporting a vulnerability

Please do not open a public issue for security problems.

Report them privately through GitHub's [private vulnerability reporting](../../security/advisories/new), or by email to jupiter.mplayplay@gmail.com. Include the affected URL or file, the steps to reproduce, and what an attacker could do.

You should get a reply within seven days. Once a fix is live, you are welcome to be credited in the release notes if you wish.

## Scope

fillprompt.com is a static site with no accounts and no user data. The parts most worth checking are:

- The Worker routes `/api/copies` and `/api/mcp-stats` (`cloudflare/counters.js`), which read and write the copy counts and MCP usage counts in Cloudflare D1.
- Redirects and response headers in `vercel.json`.
- Any place where data from the source collections is rendered into a page.

Prompt text and sample media come from third-party collections. Problems with that content (for example a broken or unsuitable image) are not security issues; open a normal issue instead.
