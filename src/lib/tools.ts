// MCP servers and Claude Code plugins, gathered by scripts/tools.mjs into src/data/.
// Each entry links to its own repository; nothing is copied, and each keeps its license.
import mcpRaw from '../data/mcp-servers.json';
import pluginRaw from '../data/plugins.json';

export interface McpServer {
  slug: string;
  name: string;
  by: string;
  desc: string;
  url: string;
  license: string;
  stars: number;
  lang: string;
  /** Where it runs: on your machine, as a cloud service, or either. */
  scope: '' | 'local' | 'cloud' | 'both';
  official: boolean;
  install: string;
  categories: string[];
  updated: string;
}
export interface Plugin {
  slug: string;
  name: string;
  by: string;
  desc: string;
  category: string;
  url: string;
  homepage: string;
  install: string;
  stars: number;
  license: string;
}

export const TOOL_PAGE = 60;

export const mcpServers = mcpRaw.servers as McpServer[];
export const mcpCategories = mcpRaw.categories.map((c) => ({ ...c, count: mcpServers.filter((s) => s.categories.includes(c.slug)).length }));
export const mcpCategoryLabel = (slug: string) => mcpCategories.find((c) => c.slug === slug)?.label ?? slug;

export const plugins = pluginRaw.plugins as Plugin[];
export const PLUGIN_MARKETPLACE = pluginRaw.marketplace;
export const PLUGIN_CATEGORY_LABELS: Record<string, string> = {
  development: 'Development',
  productivity: 'Productivity',
  database: 'Databases',
  monitoring: 'Monitoring',
  security: 'Security',
  design: 'Design',
  deployment: 'Deployment',
  automation: 'Automation',
  learning: 'Learning',
  testing: 'Testing',
  location: 'Location',
  math: 'Math',
  migration: 'Migration',
  other: 'Other',
};
export const pluginCategories = Object.keys(PLUGIN_CATEGORY_LABELS)
  .map((slug) => ({ slug, label: PLUGIN_CATEGORY_LABELS[slug], count: plugins.filter((p) => p.category === slug).length }))
  .filter((c) => c.count);
export const pluginCategoryLabel = (slug: string) => PLUGIN_CATEGORY_LABELS[slug] ?? slug;

export const mcpListPaths = (paginate: any) => paginate(mcpServers, { pageSize: TOOL_PAGE });
export const mcpCategoryPaths = (paginate: any) =>
  mcpCategories.flatMap((c) =>
    paginate(
      mcpServers.filter((s) => s.categories.includes(c.slug)),
      { params: { cat: c.slug }, pageSize: TOOL_PAGE },
    ),
  );
export const pluginListPaths = (paginate: any) => paginate(plugins, { pageSize: TOOL_PAGE });
export const pluginCategoryPaths = (paginate: any) =>
  pluginCategories.flatMap((c) =>
    paginate(
      plugins.filter((p) => p.category === c.slug),
      { params: { cat: c.slug }, pageSize: TOOL_PAGE },
    ),
  );

export const starsShort = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(n >= 10000 ? 0 : 1)}k` : String(n));
