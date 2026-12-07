# Changelog

Notable changes to [fillprompt.com](https://fillprompt.com) and this repository. Every merge to `main` deploys, so the site changes between releases; a release groups those changes. Full notes for each release are on the [releases page](https://github.com/haritel97/fillprompt/releases).

## Unreleased

- Claude Code agents (`/agents`, 422 subagents) and commands (`/commands`, 343 slash commands) from claude-code-templates, with install commands.
- Tabs across the tool catalogs, a Claude Code group in the sidebar, and links from MCP servers and plugins to their company's page.
- About page (`/about`): what fillprompt is, where its content comes from, who runs it and how to help.
- Privacy page (`/privacy`): what the site stores, measures and loads from other sites.
- This changelog.
- Companies (`/companies`): one page each for Google, NVIDIA, Anthropic, OpenAI, AWS and 10 more, with their MCP servers, Claude Code plugins, agent skills and prompts for their models.
- Google and NVIDIA sources: six official Google Cloud MCP servers, NVIDIA's Claude Code plugin marketplace (BioNeMo, DOCA, FLARE, TAO) and skill repositories from Google Gemini and NVIDIA.

## 1.1.0 (7 December 2026)

Nearly three times as many prompts, catalogs of AI tooling, a sidebar layout and a move to Cloudflare Workers. [Release notes](https://github.com/haritel97/fillprompt/releases/tag/v1.1.0).

- **Library:** 17,800+ prompts (from 6,700) from 47 collections; text prompt topics; video prompt categories; an Editorial image category; a Website & UI page and a Cursor rules type; AI makers' logos beside model names.
- **Catalogs:** 1,044 MCP servers, 315 Claude Code plugins, 61 hooks, 90 settings, 230 agent skills and 1,271 website templates, with install commands.
- **Search and accessibility:** suggestions when a search finds nothing; fill-in fields that work with a keyboard and screen readers.
- **MCP server:** a `random_prompt` tool, setup guides for Windsurf, Zed and Cline, and usage counts in Cloudflare D1.
- **Hosting:** Cloudflare Workers, cookie-free Cloudflare Web Analytics, a left sidebar.
- **Project:** donations and sponsor slots, and open issues sorted by difficulty.

Thanks to @anubhavaanand and @sarankumar1325.

## 1.0.0 (11 November 2026)

The first public release. [Release notes](https://github.com/haritel97/fillprompt/releases/tag/v1.0.0).

- 2,149 image, 906 video and 3,657 text prompts, and 67 agent skills, each crediting its author and license.
- Fill-in fields for placeholders.
- The MCP server at `https://fillprompt.com/api/mcp` (`search_prompts`, `get_prompt`, `list_filters`), listed in the official MCP Registry, and a Claude Code plugin.
- A static Astro site of about 7,000 pages with tests run on every push.
