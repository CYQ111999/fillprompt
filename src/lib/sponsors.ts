// Sponsors shown on the home page, the /sponsor page and the README.
// To add one: put its logo in public/sponsors/ (SVG or PNG, about 3:1, works on light and dark),
// add an entry below, and add the same logo and link to the Sponsors section of README.md.
// Sponsors never change which prompts are shown or how they are ranked.

export type SponsorTier = 'featured' | 'sponsor' | 'backer';

export interface Sponsor {
  name: string;
  url: string;
  /** Path under public/, e.g. '/sponsors/acme.svg'. Backers have no logo. */
  logo?: string;
  tier: SponsorTier;
}

export const SPONSORS: Sponsor[] = [];

/** Monthly tiers, in USD. The prices and perks are listed on /sponsor. */
export const SPONSOR_TIERS: { id: SponsorTier; price: number }[] = [
  { id: 'featured', price: 150 },
  { id: 'sponsor', price: 50 },
  { id: 'backer', price: 10 },
];

/** How a company starts sponsoring: an email to the public contact address. */
export const SPONSOR_EMAIL = 'jupiter.mplayplay@gmail.com';
export const sponsorMailto = (tier?: string) =>
  `mailto:${SPONSOR_EMAIL}?subject=${encodeURIComponent(`Sponsoring fillprompt${tier ? ` (${tier})` : ''}`)}`;

export const logoSponsors = SPONSORS.filter((s) => s.logo && s.tier !== 'backer');
