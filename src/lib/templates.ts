// Open-source website templates, gathered by scripts/templates.mjs into src/data/templates.json.
// Each entry links to the template's own repository or site; nothing is copied, and each keeps its license.
import raw from '../data/templates.json';

export interface Template {
  slug: string;
  name: string;
  by: string;
  desc: string;
  image: string;
  demo: string;
  url: string;
  license: string;
  stars: number;
  framework: string;
  uses: string[];
  source: string;
  updated: string;
}

export const templates = raw as Template[];
export const TEMPLATE_PAGE = 48;

// Display order and labels of the filters. Only values that have templates get a page.
export const FRAMEWORK_LABELS: Record<string, string> = {
  hugo: 'Hugo',
  jekyll: 'Jekyll',
  astro: 'Astro',
  nextjs: 'Next.js',
  gatsby: 'Gatsby',
  nuxt: 'Nuxt',
  svelte: 'Svelte',
  vue: 'Vue',
  react: 'React',
  eleventy: 'Eleventy',
  html: 'HTML & CSS',
};
export const USE_LABELS: Record<string, string> = {
  blog: 'Blog',
  portfolio: 'Portfolio',
  landing: 'Landing page',
  saas: 'SaaS & starter',
  admin: 'Admin dashboard',
  docs: 'Documentation',
  resume: 'Resume',
  academic: 'Academic',
  ecommerce: 'Shop',
  personal: 'Personal',
  website: 'Website',
};
// Where each template comes from, for the credit line on each card.
export const TEMPLATE_SOURCES: Record<string, { name: string; url: string }> = {
  hugo: { name: 'Hugo Themes', url: 'https://themes.gohugo.io/' },
  startbootstrap: { name: 'Start Bootstrap', url: 'https://startbootstrap.com/' },
  html5up: { name: 'HTML5 UP', url: 'https://html5up.net/' },
  github: { name: 'GitHub', url: 'https://github.com/topics/website-template' },
};

const countBy = (key: (t: Template) => string[]) =>
  templates.reduce<Record<string, number>>((o, t) => {
    for (const k of key(t)) o[k] = (o[k] || 0) + 1;
    return o;
  }, {});
export const frameworkCounts = countBy((t) => [t.framework]);
export const useCounts = countBy((t) => t.uses);
export const frameworks = Object.keys(FRAMEWORK_LABELS).filter((k) => frameworkCounts[k]);
export const uses = Object.keys(USE_LABELS).filter((k) => useCounts[k]);

export const templateListPaths = (paginate: any) => paginate(templates, { pageSize: TEMPLATE_PAGE });
export const templateFrameworkPaths = (paginate: any) =>
  frameworks.flatMap((fw) =>
    paginate(
      templates.filter((t) => t.framework === fw),
      { params: { fw }, pageSize: TEMPLATE_PAGE },
    ),
  );
export const templateUsePaths = (paginate: any) =>
  uses.flatMap((use) =>
    paginate(
      templates.filter((t) => t.uses.includes(use)),
      { params: { use }, pageSize: TEMPLATE_PAGE },
    ),
  );

/** License ids as people know them. */
export const licenseLabel = (id: string) => (id === 'CC-BY-3.0' ? 'CC BY 3.0' : id === 'CC-BY-4.0' ? 'CC BY 4.0' : id);
