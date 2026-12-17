// Site-wide settings for the current Summit edition.
//
// Until the 2027 rebrand, the 2027 pages are built entirely in code (no Sanity),
// and the header/footer navigation is defined here. The Sanity `menus` document is also shared with the archived
// 2026 site (served from the `archive/summit-2026` branch and proxied at /2026/*),
// whose SSR pages read it on every request, so it must not be repurposed for 2027.
// When Sanity is linked again for 2027, switch `USE_CMS_MENUS` back to true.
import type { MenusData } from './menus';

export const SUMMIT_YEAR = 2027;

/** Sessionize page where 2027 abstracts are submitted (it can't be iframed, so we link to it). */
export const CFA_SESSIONIZE_URL = 'https://sessionize.com/nextflow-summit-boston-2027/';

export const CFA_PATH = `/${SUMMIT_YEAR}/boston/call-for-abstracts`;

/** Event and Call for Abstracts details, shared by the homepage and the CFA page. */
export const EVENT_LOCATION = 'Boston';
export const EVENT_DATES = 'April 27–30, 2027';
export const EVENT_LINE = `Nextflow Summit ${EVENT_LOCATION} · ${EVENT_DATES}`;
export const CFA_DEADLINE = 'February 5, 2027';
export const CFA_DEADLINE_DAY = 'Friday';
/** Closing time on the deadline day, as configured in Sessionize. */
export const CFA_DEADLINE_TIME = '11:59 PM ET';
export const CFA_HEADLINE = 'Call for Abstracts for Talks and Posters are Now Open';

/** Social share image (og:image) for the 2027 pages: a Boston 2026 photo, 1200×630. */
export const SHARE_IMAGE =
  'https://cdn.sanity.io/images/o2y1bt2g/summit/555c7f3a7c348fded134cd8e1ba6563e139ac77c-6960x4640.jpg?w=1200&h=630&fit=crop&auto=format';
export const PAST_EVENTS_PATH = '/past-events';

export const USE_CMS_MENUS = false;

const internal = (path: string) => ({ isExternal: false, internalLink: path });
const external = (url: string) => ({ isExternal: true, externalUrl: url });

export const HOLDING_MENUS: MenusData = {
  _id: 'holding-menus',
  _type: 'menus',
  headerMenu: [
    { linkTitle: 'Call for Abstracts', link: internal(CFA_PATH) },
    { linkTitle: 'Past Events', link: internal(PAST_EVENTS_PATH) },
  ],
  headerBtn: { buttonText: 'Submit an abstract', buttonUrl: internal(CFA_PATH) },
  mobileMenu: [
    { _type: 'singleLink', linkTitle: 'Call for Abstracts', link: internal(CFA_PATH) },
    { _type: 'singleLink', linkTitle: 'Past Events', link: internal(PAST_EVENTS_PATH) },
  ],
  mobileBtn: { buttonText: 'Submit an abstract', buttonUrl: internal(CFA_PATH) },
  footerMenu: [
    {
      footerTitle: `${SUMMIT_YEAR}`,
      footerLinks: [{ linkTitle: 'Call for Abstracts', link: internal(CFA_PATH) }],
    },
    {
      footerTitle: 'Information',
      footerLinks: [
        { linkTitle: 'Past Events', link: internal(PAST_EVENTS_PATH) },
        { linkTitle: '2026 Summit', link: internal('2026/boston/overview') },
      ],
    },
    {
      footerTitle: 'Follow',
      footerLinks: [
        { linkTitle: 'LinkedIn', link: external('https://www.linkedin.com/company/14065390/') },
        { linkTitle: 'Bluesky', link: external('https://bsky.app/profile/nextflow.io') },
        { linkTitle: 'Twitter / X', link: external('https://twitter.com/nextflowio') },
        { linkTitle: 'GitHub', link: external('https://github.com/nextflow-io') },
        { linkTitle: 'YouTube', link: external('https://www.youtube.com/channel/UCBDzWsz3bDsxZblHbmGxsww') },
        { linkTitle: 'Slack', link: external('https://nextflow.io/slack-invite.html') },
      ],
    },
  ],
};
