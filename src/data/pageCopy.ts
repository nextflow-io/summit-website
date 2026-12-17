// Copy for the 2027 homepage and Call for Abstracts page.
//
// While `USE_CMS_PAGES` is false (src/data/site.ts) this returns only the values
// defined in code and makes no Sanity request. Once it is true, it reads the
// PUBLISHED `settings`, `bostonOverview` (homepage) and `bostonCfa` (Call for
// Abstracts) documents at build time, field by field, and falls back to the code
// value for any field left empty.
import { sanityClient } from 'sanity:client';
import { fetchSettings, type SettingsData } from './settings';
import type { Link } from './menus';
import { formatLink } from '@utils/linkFormatter';
import { textBlocks } from '@utils/textBlocks';
import {
  USE_CMS_PAGES,
  SUMMIT_YEAR,
  CFA_PATH,
  CFA_DEADLINE,
  CFA_DEADLINE_DAY,
  CFA_HEADLINE,
  SHARE_IMAGE,
} from './site';

type Block = {
  _type?: string;
  children?: { text?: string }[];
};

interface CmsPage {
  seo?: {
    title?: string;
    description?: string;
    shareImage?: { asset?: { url?: string } };
  };
  hero?: {
    headline?: string;
    bodycopy?: Block[];
    button1?: { buttonText?: string; buttonUrl?: Link };
  };
}

/** Meta props shared by both pages (spread into <Meta>). */
export interface MetaCopy {
  title: string;
  description: string;
  imgUrl: string;
  /** Only set when reading Sanity: supplies the site name in <title>. */
  settings?: SettingsData;
}

export interface HomeCopy {
  meta: MetaCopy;
  headline: string;
  /** Portable Text blocks for the hero body. */
  content: Block[];
  ctaText: string;
  ctaLink: string;
  /** Only set when the CMS button links off-site. */
  ctaExternal?: true;
}

export interface CfaCopy {
  meta: MetaCopy;
  headline: string;
  intro: string;
  /** Visible text of the hero button that jumps to the form. */
  deadlineLabel: string;
}

// Drafts are never read: the client has no token, and the filter makes it explicit.
const PAGE_QUERY = `*[_type == $type && !(_id in path("drafts.**"))][0]{
  seo { title, description, shareImage { asset-> { url } } },
  hero { headline, bodycopy, button1 { buttonText, buttonUrl } }
}`;

async function fetchPublishedPage(type: string): Promise<CmsPage | null> {
  return sanityClient.fetch(PAGE_QUERY, { type });
}

const blockText = (block: Block) =>
  (block.children ?? []).map((child) => child.text ?? '').join('').trim();

const hasText = (blocks?: Block[]): blocks is Block[] =>
  Array.isArray(blocks) && blocks.some((b) => blockText(b) !== '');

/** Trimmed string, or undefined when empty, so `||` falls back to the code value. */
const str = (value?: string | null) => value?.trim() || undefined;

const HOME_FALLBACK: HomeCopy = {
  meta: {
    title: 'Home',
    description:
      'Nextflow Summit brings together the scientists, bioinformaticians, engineers, and leaders who turn biological data into discoveries.',
    imgUrl: SHARE_IMAGE,
  },
  headline: `Nextflow Summit Boston ${SUMMIT_YEAR}`,
  content: textBlocks(
    'Nextflow Summit brings together the scientists, bioinformaticians, engineers, and leaders who turn biological data into discoveries. Join us in Boston for two days of talks, poster sessions, workshops, and networking.',
    `${CFA_HEADLINE}. Submit your abstract by ${CFA_DEADLINE_DAY}, ${CFA_DEADLINE}.`,
  ),
  ctaText: 'Submit an abstract',
  ctaLink: CFA_PATH,
};

const CFA_FALLBACK: CfaCopy = {
  meta: {
    title: `Call for Abstracts | Boston ${SUMMIT_YEAR}`,
    description:
      "Whether you're running Nextflow at scale, designing proteins, training models or building agents, we want to hear how your work is moving discovery and development forward.",
    imgUrl: SHARE_IMAGE,
  },
  headline: CFA_HEADLINE,
  intro:
    "Whether you're running Nextflow at scale, designing proteins, training models or building agents, we want to hear how your work is moving discovery and development forward. Tell us what you built, what it changed and what you learned along the way.",
  deadlineLabel: `Deadline: ${CFA_DEADLINE}`,
};

function metaFrom(page: CmsPage | null, settings: SettingsData | null, fallback: MetaCopy): MetaCopy {
  return {
    title: str(page?.seo?.title) || fallback.title,
    description: str(page?.seo?.description) || fallback.description,
    imgUrl: str(page?.seo?.shareImage?.asset?.url) || fallback.imgUrl,
    ...(settings ? { settings } : {}),
  };
}

export async function getHomeCopy(): Promise<HomeCopy> {
  if (!USE_CMS_PAGES) return HOME_FALLBACK;
  const [page, settings] = await Promise.all([fetchPublishedPage('bostonOverview'), fetchSettings()]);
  const hero = page?.hero;
  // The button is taken only as a pair: a label without a link (or the reverse)
  // keeps the code-defined "Submit an abstract" button.
  const ctaText = str(hero?.button1?.buttonText);
  const ctaLink = formatLink(hero?.button1?.buttonUrl);
  const cmsButton = Boolean(ctaText && ctaLink);
  return {
    meta: metaFrom(page, settings, HOME_FALLBACK.meta),
    headline: str(hero?.headline) || HOME_FALLBACK.headline,
    content: hasText(hero?.bodycopy) ? hero.bodycopy : HOME_FALLBACK.content,
    ctaText: cmsButton ? ctaText! : HOME_FALLBACK.ctaText,
    ctaLink: cmsButton ? ctaLink! : HOME_FALLBACK.ctaLink,
    ...(cmsButton && hero?.button1?.buttonUrl?.isExternal ? { ctaExternal: true as const } : {}),
  };
}

export async function getCfaCopy(): Promise<CfaCopy> {
  if (!USE_CMS_PAGES) return CFA_FALLBACK;
  const [page, settings] = await Promise.all([fetchPublishedPage('bostonCfa'), fetchSettings()]);
  const hero = page?.hero;
  // The page's About / themes / topics / Talks-Posters sections are laid out in
  // code; only the hero is read from Sanity. Its intro is the first paragraph of
  // the hero body copy.
  const firstParagraph = (hero?.bodycopy ?? []).map(blockText).find((text) => text !== '');
  return {
    meta: metaFrom(page, settings, CFA_FALLBACK.meta),
    headline: str(hero?.headline) || CFA_FALLBACK.headline,
    intro: firstParagraph || CFA_FALLBACK.intro,
    deadlineLabel: str(hero?.button1?.buttonText) || CFA_FALLBACK.deadlineLabel,
  };
}
