/**
 * Reads a CodeChef profile page (https://www.codechef.com/users/<username>).
 *
 * CodeChef has no public API, so this parses HTML. Every selector and text
 * pattern lives in SELECTORS below: when CodeChef changes its page, this is the
 * only place to update (and test/fixtures shows what the page looked like).
 * Each field is read independently; anything missing becomes `null` plus a
 * warning, so a partly changed page still gives partial stats.
 */
import * as cheerio from 'cheerio';
import type { CodeChefStats } from '../../src/lib/platforms/types.js';

export const SELECTORS = {
  /** Present on every real profile page. */
  container: '.user-details-container',
  avatar: '.user-details-container header img',
  rating: '.rating-header .rating-number',
  /** e.g. "2★" in the side panel. */
  starBadge: '.user-details .rating',
  /** "(Highest Rating 1520)" */
  highestRating: /Highest Rating\s*(\d+)/i,
  /** <li><a><strong>12345</strong></a> Global Rank</li> */
  rankItems: '.rating-ranks li',
  country: '.user-country-name',
  /** "Total Problems Solved: 152" (current page); "Fully Solved (152)" (older page) */
  solved: [/Total Problems Solved:\s*(\d+)/i, /Fully Solved\s*\((\d+)\)/i],
  contests: /No\.\s*of Contests Participated:\s*(\d+)/i,
  /** Inline scripts the page uses for its charts. */
  ratingHistory: /var\s+all_rating\s*=\s*(\[[\s\S]*?\]);/,
  dailySubmissions: /userDailySubmissionsStats\s*=\s*(\[[\s\S]*?\]);/,
} as const;

/** CodeChef star bands, used when the page shows a rating but no star badge. */
export function starsForRating(rating: number): number {
  const floors = [1400, 1600, 1800, 2000, 2200, 2500];
  return 1 + floors.filter((f) => rating >= f).length;
}

const firstInt = (text: string | undefined): number | null => {
  const m = text?.replace(/,/g, '').match(/\d+/);
  return m ? Number(m[0]) : null;
};

export interface ParsedCodeChef {
  /** False when the page doesn't look like a profile at all. */
  isProfile: boolean;
  stats: CodeChefStats;
  avatar?: string;
  calendar?: Record<string, number>;
  warnings: string[];
}

export function parseCodeChefProfile(html: string): ParsedCodeChef {
  const $ = cheerio.load(html);
  const text = $('body').text().replace(/\s+/g, ' ');
  const warnings: string[] = [];
  const isProfile = $(SELECTORS.container).length > 0;

  const rating = firstInt($(SELECTORS.rating).first().text());
  if (rating === null) warnings.push('Rating not found on the CodeChef page.');

  const starText = $(SELECTORS.starBadge).first().text();
  const starMatch = starText.match(/(\d)\s*★/);
  const stars = starMatch ? Number(starMatch[1]) : rating !== null ? starsForRating(rating) : null;

  const highest = text.match(SELECTORS.highestRating);

  let globalRank: number | null = null;
  let countryRank: number | null = null;
  let sawRanks = false;
  $(SELECTORS.rankItems).each((_, li) => {
    const label = $(li).text();
    const value = firstInt($(li).find('strong').first().text()); // "Inactive" / "NA" → null
    if (/global/i.test(label)) {
      sawRanks = true;
      globalRank = value;
    } else if (/country/i.test(label)) {
      sawRanks = true;
      countryRank = value;
    }
  });
  if (!sawRanks) warnings.push('Ranks not found on the CodeChef page.');

  let solved: number | null = null;
  for (const pattern of SELECTORS.solved) {
    const m = text.match(pattern);
    if (m) {
      solved = Number(m[1]);
      break;
    }
  }
  if (solved === null) warnings.push('Problems solved not found on the CodeChef page.');

  let contestsAttended: number | null = firstInt(text.match(SELECTORS.contests)?.[1]);
  const history = html.match(SELECTORS.ratingHistory)?.[1];
  if (contestsAttended === null && history) {
    try {
      const list = JSON.parse(history) as unknown[];
      if (Array.isArray(list)) contestsAttended = list.length;
    } catch {
      /* chart data is optional */
    }
  }

  let calendar: Record<string, number> | undefined;
  const daily = html.match(SELECTORS.dailySubmissions)?.[1];
  if (daily) {
    try {
      const list = JSON.parse(daily) as { date?: string; value?: number }[];
      calendar = {};
      for (const { date, value } of list) {
        const m = date?.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
        if (m && typeof value === 'number' && value > 0) {
          calendar[`${m[1]}-${m[2].padStart(2, '0')}-${m[3].padStart(2, '0')}`] = value;
        }
      }
    } catch {
      calendar = undefined;
    }
  }

  const src = $(SELECTORS.avatar).first().attr('src');
  const avatar = src ? new URL(src, 'https://www.codechef.com').href : undefined;
  const country = $(SELECTORS.country).first().text().trim() || null;

  return {
    isProfile,
    stats: {
      solved,
      rating,
      highestRating: highest ? Number(highest[1]) : null,
      stars,
      globalRank,
      countryRank,
      country,
      contestsAttended,
    },
    ...(avatar ? { avatar } : {}),
    ...(calendar ? { calendar } : {}),
    warnings,
  };
}
