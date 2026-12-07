/**
 * Standalone trust pages: privacy, terms, disclosure, contact and how we review apps (SEO audit T3, T12).
 * Copy from seo-handoff/CONTENT.md §1–4 and §7. The privacy policy's data flows were written from the code:
 * server/events.ts, server/index.ts (/api/click, /api/consent, /api/leads), server/auth.ts, src/services/rewardsService.ts
 * and every localStorage key in src. Update it whenever one of those changes.
 *
 * {{LEGAL REVIEW}}: /privacy and /terms need a lawyer's approval before they go live.
 *
 * Any paragraph or list item that still contains "{{" is an unconfirmed fact. `published()` leaves it out
 * of the page, and drops a heading whose whole section is unconfirmed, so placeholders never reach visitors.
 */

export interface LegalPage {
  title: string
  description: string
  h1: string
  body: string
}

export const COMPANY = 'Oshads Media LLC'
export const ADDRESS = '16192 Coastal Highway, Lewes, Delaware 19958, USA'

/** The page body without any unconfirmed block. */
export function published(md: string) {
  const blocks = md
    .trim()
    .split(/\n\s*\n/)
    .map((b) => (/^(- |\d+\. )/.test(b) ? b.split('\n').filter((l) => !l.includes('{{')).join('\n') : b))
    .filter((b) => b.trim() && !b.includes('{{'))
  const heading = (b?: string) => !!b && b.startsWith('## ')
  return blocks.filter((b, i) => !heading(b) || (i + 1 < blocks.length && !heading(blocks[i + 1]))).join('\n\n')
}

export const legalPages: Record<string, LegalPage> = {
  '/privacy': {
    title: 'Privacy Policy · OshAds',
    description: 'What OshAds collects when you browse, play or earn Osh coins, why, and how to ask us to delete it.',
    h1: 'Privacy Policy',
    body: `
Last updated: {{TO CONFIRM: date of publication}}

This policy explains what data OshAds (click.oshads.com), run by ${COMPANY}, collects and why.

## Who we are

${COMPANY}, ${ADDRESS}.

Contact: {{TO CONFIRM: privacy email}}.

## What we collect

**When you browse.** You don't need an account. Our own counter, on our own server, records the pages you open, the apps you view, the store and website buttons you click, the games you start, what you search or filter for, how long a page was open and how far you scrolled. With each event we keep the page address, the site or campaign that sent you, your device type (phone, tablet or computer), your operating system and, when our hosting network supplies it, your country. We don't store your IP address or your full browser details.

**How we count visitors.** Without the cookie below, a visitor is a code made from your IP address, your browser and a random value that changes every day, so we can't recognise you from one day to the next. If your browser sends Global Privacy Control or Do Not Track, we record nothing and don't ask about cookies. We use your IP address for a short time, in memory only, to stop abuse such as too many requests.

**On your device.** The site saves these settings in your browser, and they stay there until you clear the site's data:
- Your cookie choice, and whether you confirmed you are 18 or older.
- Your Osh coins wallet number (see below).
- Game scores, progress and sound settings.
- Apps you viewed recently and your recent searches, so we can show them again.
- Your light or dark theme.

**When you earn Osh coins.** Your first click on a store or website button creates a random wallet number in your browser. We keep that number with your rewards: which app, how many coins, and whether the install is pending or confirmed. We never ask for your name, email or phone number.

**When you click to install an app.** We record a click number, the app, the time, your wallet number, the site that sent you, your device type, operating system and country. The click number is added to the app maker's tracking link, so their attribution provider (for example AppsFlyer, Adjust, Branch or Singular) can tell us the install happened and we can confirm your coins.

**When you play games.** Scores and progress stay in your browser. We only count that a game was started.

**When you contact us as a business.** The form on our Brands page sends us your name, work email, company, app link and message.

**Staff accounts.** Only OshAds staff have accounts, for our dashboard. They sign in with a password or with their company Google account.

## Why we use it

- To run the site and keep it secure.
- To credit Osh coins for confirmed installs.
- To understand which pages are useful (analytics).
- To meet legal obligations.

We do not sell your personal data. {{TO CONFIRM: true as stated}}

## Who we share it with

- **Our hosting provider** runs the servers that store this data.
- **App makers and their attribution providers** receive the click number when you follow a link to their app.
- **Google Fonts** serves the site's fonts, so your browser connects to Google when a page loads.
- We use no advertising networks, no outside analytics companies and no tracking pixels.

App makers learn that an install came from OshAds. They do not receive your name or contact details from us. {{TO CONFIRM}}

## Cookies

- **osh_vid** is set only if you accept cookies. It lets us recognise a returning visitor and lasts one year. Decline and it is removed.
- **sid** and **g_oauth** are used only when staff sign in to the dashboard.

You can change your choice at any time with the Cookie settings link in the footer.

## How long we keep it

{{TO CONFIRM: retention periods}}

## Your rights

You can ask to see, correct or delete your data, or withdraw consent, by writing to {{TO CONFIRM: privacy email}}. We reply within {{TO CONFIRM: e.g. 30 days}}.

If you are in India, you also have the rights given by the Digital Personal Data Protection Act, 2023. {{LEGAL REVIEW}}

## Children

OshAds is not meant for children. Loan and betting listings are for adults (18+) only.

## Changes

We will update the date above when this policy changes.
`,
  },

  '/terms': {
    title: 'Terms of Use · OshAds',
    description: 'The rules for using OshAds, earning Osh coins and following links to third-party apps.',
    h1: 'Terms of Use',
    body: `
Last updated: {{TO CONFIRM: date}}

These terms apply to click.oshads.com, run by ${COMPANY}. By using the site you agree to them.

## What OshAds is

OshAds is a free guide to mobile apps. We describe apps in plain words and link to their official store or website. We are not a lender, bank, broker or app store, and we do not give financial, legal or investment advice.

## Third-party apps

Every app listed here belongs to its maker. Before you install it, sign up, borrow or invest, read the maker's own terms, privacy policy and, for loans, the Key Facts Statement. Your agreement is with them, not with OshAds. We are not responsible for their products, decisions or conduct.

## Age

Loan, trading, crypto and betting listings are for people aged 18 or over. You confirm your age before installing them.

## Osh coins

- You earn Osh coins when you install an app marked with a reward and the install is confirmed by {{TO CONFIRM: attribution partner / method}}.
- Coins have {{TO CONFIRM: cash value / redemption options / expiry / limits}}.
- We may withhold coins for fraudulent or repeated installs.
- {{TO CONFIRM: full reward rules}}

## Acceptable use

Don't misuse the site, for example by scraping it at a harmful rate, faking installs or attacking it.

## Accuracy

We check listings before publishing them and show the date each was checked. App makers can change their terms at any time, so always confirm the cost and conditions in the app before you agree to anything.

## Liability

{{LEGAL REVIEW: limitation of liability clause}}

## Governing law

{{TO CONFIRM: jurisdiction}}

## Contact

{{TO CONFIRM: email}} · ${COMPANY}, ${ADDRESS}.

${COMPANY}, ${ADDRESS}.
`,
  },

  '/disclosure': {
    title: 'How OshAds Makes Money · Advertising Disclosure',
    description: 'OshAds is free because app makers pay us. Here is exactly how: sponsored listings and paid installs.',
    h1: 'How OshAds makes money',
    body: `
OshAds is free for you. App makers pay us in two ways:

1. **Sponsored listings.** Some app makers pay to be listed or featured. These listings carry a **Sponsored** label.
2. **Paid installs.** When an app shows an Osh coin reward, its maker pays OshAds when you install it through us. Part of that payment comes back to you as Osh coins.

## What payment does not buy

{{TO CONFIRM: owner must confirm these statements are true before publishing}}

- An app's facts (who the lender is, what it costs, what permissions it asks for) come from the maker's official documents, not from its marketing. {{TO CONFIRM}}
- Paying does not remove an app's warnings or the "Not verified" labels. {{TO CONFIRM}}
- Any text written by the app maker is shown as "From the developer". {{TO CONFIRM}}

## Loan apps

Several reward apps are loan apps. Getting coins is never a reason to borrow. Read the Key Facts Statement, which shows the full yearly cost (APR) and fees, before you accept a loan. See [How we review apps](/how-we-review).

Questions: {{TO CONFIRM: email}}
`,
  },

  '/contact': {
    title: 'Contact OshAds',
    description: 'How to reach OshAds about a listing, Osh coins, privacy, or a complaint.',
    h1: 'Contact OshAds',
    body: `
- **Listings, errors and complaints:** {{TO CONFIRM: email}}
- **Osh coins and rewards:** {{TO CONFIRM: email or in-app support}}
- **Privacy requests:** {{TO CONFIRM: privacy email}}
- **Grievance officer:** {{TO CONFIRM: name and email}} {{LEGAL REVIEW: confirm whether required}}
- **Post:** ${COMPANY}, ${ADDRESS}

## Trouble with a loan app?

OshAds can't act on loans. For harassment or fraud, call **1930** or report at [cybercrime.gov.in](https://cybercrime.gov.in). To complain about an unauthorised lender, use [sachet.rbi.org.in](https://sachet.rbi.org.in).
`,
  },
}
