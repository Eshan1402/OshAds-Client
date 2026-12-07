# click.oshads.com: Brief, Roadmap and Step-by-Step Fixes

*Pulls together every report in this folder (full audit, page, technical, schema, GEO, content, local, sitemap and the 12 findings files) as of 2026-12-07. Current score: **55/100**. Target: **70+** by the 2027-01-06 recheck.*

---

## 1. The Brief

**What the site is:** an India-focused app-discovery and affiliate site run by Oshads Media LLC (Delaware). It lists 13 loan apps, pays 20 "Osh coins" per install, and also has a 20-post blog and 7 browser games. Google treats loans as YMYL ("Your Money or Your Life") content and holds it to its strictest quality bar.

**What's good:**
- Clean URLs and canonical tags, HTTPS, and every page returns 200.
- Valid structured data on 53 of 60 pages.
- AI crawlers are allowed, and the site shows every crawler the same content (no cloaking).
- The RBI post is accurate, and the writing is readable.
- The legal name and address are published.

**What's holding it back, in order:**

| # | Problem | Why it matters | Report |
|---|---|---|---|
| 1 | **A loan listing understates its own cost.** Chinmay says the APR is 26–36%, but its own worked example works out to about 46–50%. | This is the worst kind of error on a money page, and it's a regulatory risk as well as an SEO one. | CONTENT #1 |
| 2 | **Google can't see the app listings.** All 13 `/app/*` pages render as the same 18+ age-gate screen. | The core commercial pages are invisible to Google, or treated as duplicates. | TECHNICAL #1 |
| 3 | **Trust text exists only after JavaScript runs.** Privacy, terms and disclosure sit inside /about, and `/privacy`, `/terms`, `/contact` and `/disclosure` return 404. The disclosure doesn't mention the paid install rewards. | Google looks for "who runs this and how they make money" first on YMYL sites. | FULL #1, CONTENT #5 |
| 4 | **The listings aren't reviews.** They are the lenders' own marketing copy, or an 80-word template, although the site claims "every app is checked by our team". | The site makes a claim its pages don't support. | CONTENT #2 |
| 5 | **About a third of pages are duplicates:** 6 empty categories, 8 game pages that show the hub's text, and two copies of the Chinmay page. | They waste crawling and dilute the site's quality signals. | CONTENT #3 |
| 6 | **The site is client-rendered.** Titles and H1s change after JavaScript on about half the pages, and the hub pages are mostly JavaScript-only. | Google, Bing and AI crawlers each see a different site. | TECHNICAL #2, #4 |
| 7 | **The site is slow:** lab LCP is 5–7 s and CLS is 0.32. | It fails Core Web Vitals. | TECHNICAL #5 |
| 8 | **No off-site identity.** The brand is absent from 9 of 9 search checks and gets confused with OGAds. The posts link to no sources and have no named authors. | It has no authority for AI answers or Google. | GEO #1, #3 |

**The one-line strategy:** first make the money pages accurate and visible, then make them real reviews, then make the site fast and known.

---

## 2. The Best Outputs to Make From This Audit

You already have the analysis. These are the formats it's most useful in, for different readers:

| Output | For whom | How | Status |
|---|---|---|---|
| **Interactive HTML workbench** with filters, copy buttons and a checklist | You or the client, to track progress | `claude-seo run google_report.py --type full --data audit-data.json --domain click.oshads.com --output-dir . --format html` | Ready to generate |
| **A4 PDF report** | The client or decision-maker (executive view) | Same command with `--format pdf` | Ready to generate |
| **This roadmap** | Project manager, to sequence the work | `ROADMAP.md` | ✅ Done |
| **Developer ticket list** | Engineers: one ticket per step in §4, each with a "verify" line | Copy the steps in §4 into Jira, Linear or GitHub issues | Ready to copy |
| **Fix kit** (schema, robots, titles, copy, sitemap) | Developer and content writer | `fixes/`; see `fixes/README.md` | ✅ Done, with TO CONFIRM items |
| **Loan-app review template + "How we review apps" page** | Content team, as the site's differentiator | See Phase 3, step 3.1 | To write once the facts are verified |

**Recommendation:** send the client the **PDF plus this roadmap**, and work from the **HTML workbench** internally.

---

## 3. Who Does What

| Owner | Phases |
|---|---|
| **Owner / compliance** | 0, 3.6, 4.3 (decisions and sign-off) |
| **Developer** (React/Vite codebase and hosting) | 1, 2, 4.1 |
| **Content / editor** | 3 |
| **Marketing** | 4.2 |

The site's source code isn't in this folder, so **"Where"** below names the part of the app (route, component, server stub, hosting config), not exact file paths.

---

## 4. Roadmap: Step by Step

### Phase 0: Stop the Damage (Day 1–2) · Owner + Content

**0.1 Correct or remove the Chinmay APR.**
- **Where:** the `/app/chinmay` listing content (CMS or data file) and its duplicate.
- **How:** remove the "28% p.a." and "APR 26%–36%" lines until you have the lender's Key Facts Statement (KFS). Then publish the KFS figure and link to it.
- **Verify:** recompute the APR from the page's own example. It must match the stated APR.

**0.2 Check every lender's regulator status.**
- **Where:** outside the site. Use the RBI NBFC list and the RBI list of digital lending apps.
- **How:** for each of the 13 apps, record the regulated entity (NBFC or bank) and its registration number. Leave out any app you can't match.
- **Verify:** keep a spreadsheet with an RBI link for each app.

**0.3 Start a legal review of `/categories/betting`.**
- **Where:** the betting category page.
- **How:** have counsel check it against the Online Gaming Act 2025. Until they sign off, noindex the page or take it down.

---

### Phase 1: Indexing and Trust Basics (Week 1) · Developer

**1.1 Ungate the app listings.** *(Critical)*
- **Where:** the `/app/:slug` route component, and the age-gate component it wraps.
- **How:** always render the listing content: name, description, developer, category and official store link. Wrap **only the install/CTA button** in the 18+ check.
- **Verify:** render `/app/payme`. The word count should be close to the 693 words in the served HTML, not 184.

**1.2 Create standalone legal pages.**
- **Where:** new routes `/privacy`, `/terms`, `/contact` and `/disclosure`, rendered on the server. Link them from the footer.
- **How:** move the text out of /about and expand it:
  - full terms, rather than the current single sentence;
  - a contact or grievance channel;
  - a disclosure that names paid listings **and** the coin-reward installs.

  Draft copy is in `fixes/05-copy-and-offsite.md`.
- **Verify:** `curl -I` returns 200 for each page, and `curl -s / | grep privacy` finds the footer link.

**1.3 Show the paid-placement labels.**
- **Where:** the app card component and the app listing page.
- **How:** show a "Sponsored" label on paid listings. Next to each reward, add the line "Reward apps pay OshAds for each confirmed install."
- **Verify:** the raw HTML of `/app/navi` contains the disclosure line.

**1.4 Deploy the corrected sitemap.**
- **Where:** `/sitemap.xml`, or better, the build step that generates it.
- **How:** use `fixes/06-sitemap.xml` (53 URLs, valid namespace, no duplicates, real dates only). Ship it in the same release as 1.5 and 1.6, then resubmit it in Search Console. See `SITEMAP-STRUCTURE.md`.
- **Verify:** `curl -s https://click.oshads.com/sitemap.xml | head -2` shows the sitemaps.org namespace, and Search Console reports "Success" with 53 URLs. (This replaces the "60" in ACTION-PLAN Q2.)

**1.5 Noindex the 6 empty categories.**
- **Where:** the `/categories/:slug` route, when a category has no apps.
- **How:** output `<meta name="robots" content="noindex, follow">` **in the served HTML**, not only after JavaScript runs.
- **Verify:** view-source on `/categories/food` shows the tag.

**1.6 Redirect the duplicate Chinmay page.**
- **Where:** hosting or server redirects config.
- **How:** set a 301 from `/app/chinmay-personal-loan-app` to `/app/chinmay`.
- **Verify:** `curl -I` shows `301` and the right `Location`.

**1.7 Add the hub pages to the server-rendered nav and footer.**
- **Where:** the server/crawl-copy HTML stub's header and footer.
- **How:** link /blog, /categories, /about, /rewards, /explore, /brands and /trending.
- **Verify:** a crawl with no JavaScript finds 0 orphaned pages.

---

### Phase 2: Rendering and Speed (Weeks 2–3) · Developer

**2.1 Prerender the public routes.** *(This fixes several issues at once.)*
- **Where:** the Vite build config.
- **How:** add static prerendering, using vite-plugin-ssr/Vike or a prerender step, for `/`, the hubs, `/blog/*`, `/app/*`, `/categories/*` and `/games/*`. Keep `/dashboard` and `/login` client-side.
- **Verify:** `curl /about` (no JavaScript) contains the disclosure and review-method text, and the served word counts are close to the rendered ones.

**2.2 Make one title and one H1 per page.**
- **Where:** the client-side head manager (`useMeta` or similar) and the page H1s.
- **How:** the client must output exactly the server's title and H1. Use `fixes/04-titles-and-descriptions.csv` for the wording.
- **Verify:** `render_page.py --mode always` reports `title_changed: false` and the same H1 on all 58 pages.

**2.3 Fix Core Web Vitals.**
- **Where:** `index.html` `<head>`, the image components and the hero.
- **How:**
  - self-host 2–3 font families with `font-display: swap`, replacing the 5 render-blocking Google Fonts;
  - give every logo `width` and `height`;
  - reserve the hero's height;
  - stop lazy-loading the first image and give it `fetchpriority="high"`;
  - code-split the roughly 750 KB of preloaded JavaScript.
- **Verify:** Lighthouse mobile shows LCP under 2.5 s and CLS under 0.1 on 4 templates.

**2.4 Fix the images.**
- **Where:** the logo and image components.
- **How:** serve logos as cacheable files instead of the 229 KB of inline base64, and give the hero logos their app names as alt text.
- **Verify:** the `alt=""` count falls from 44.

**2.5 Fix the mobile cookie banner.**
- **How:** make it a slim bottom bar so it no longer covers the 18+ button.

---

### Phase 3: Content and E-E-A-T (Weeks 3–6) · Content, with developer for templates

**3.1 Publish a "How we review apps" page.**
- **Where:** a new route, linked from the homepage, the listings and the footer.
- **How:** state the "4 checks" the homepage promises, in plain steps: regulated lender verified, APR and fees from the KFS, permissions checked, grievance contact found. Name the reviewer.

**3.2 Rewrite every app listing in your own words, using the verified facts from step 0.2.**
- **Where:** each `/app/*` listing.
- **Template:**
  - what the app is;
  - the regulated lender (NBFC or bank), with RBI links;
  - the APR range and upfront fees from the KFS;
  - permissions requested;
  - grievance officer;
  - pros and cons;
  - "Checked on [date] by [name]".

  Quote lender claims only as attributed claims. Noindex any listing you can't verify.
- **Also:** move Jar (digital gold) out of Small Loans.
- **Verify:** each page has 400+ words of your own text, with no first-person lender copy.

**3.3 Add a named author, a reviewer and sources to the 5 money posts.**
- **Which posts:** RBI rules, UPI scams, fake loan app, fake trading app and app permissions.
- **How:** use a named author and reviewer (a Person, not "OshAds team"). Link sources inline: rbi.org.in, sachet.rbi.org.in, cybercrime.gov.in and the 1930 helpline, scores.sebi.gov.in, and Chakshu. Open each post with a 40–60-word direct answer. Byline and sources blocks are in `fixes/05`.
- **Verify:** each post has at least 2 links to .gov.in or rbi.org.in sites.

**3.4 Turn `/categories/loans` into a comparison page.**
- **How:** add a table with lender, NBFC, APR range (from the KFS), fees and tenure, plus an "Updated" date.

**3.5 Write two new pages** that fill the gaps found in the search checks:
- "Loan app harassment: what to do", covering 1930, cybercrime.gov.in, Sachet and filing an FIR.
- "How to check if a loan app is RBI registered", covering the DLA list, the NBFC list and the KFS.

**3.6 Prune the off-topic news (owner decision).**
- **How:** noindex or move the Nvidia, El Niño and Anthropic posts. Keep the scam-related ones (GTA 6, PS5, Google AI opt-out). Remove any you noindex from the sitemap.

**3.7 Give each game page unique text.**
- **How:** add a 150–300-word intro to each game page (how to play, controls, tips), give it its own H1, and link it to the matching tips post.

---

### Phase 4: Schema, Entity and Measurement (Weeks 4–8)

**4.1 Deploy the structured data.** *(Developer)*
- **Where:** `<head>` JSON-LD in the server-rendered HTML.
- **How:**
  - `fixes/01` goes on the homepage (Organization + WebSite, with the PNG logo).
  - `fixes/02` goes on posts, once the author is named and each post has an image.
  - `fixes/02b` goes on app pages, after step 1.1.
  - `fixes/02c` goes on categories.
  - Add `AboutPage`/`CollectionPage` markup to the 7 hub pages.
- **Don't add:** ratings or reviews you don't have, or HowTo markup.
- **Verify:** the Rich Results Test passes on `/` and on one post.

**4.2 Build the brand's identity off-site.** *(Marketing)*
- **How:** create a LinkedIn company page for Oshads Media LLC and an X account with the same one-line bio. Link click.oshads.com from oshads.com. Add the profile URLs to `sameAs` in `fixes/01`.
- **Don't create:** a Google Business Profile or map listings (LOCAL report: the Lewes address appears to be a registered agent's).
- **Verify:** a search for "OshAds" stops returning OGAds.

**4.3 Decide on AI training.** *(Owner)*
- **How:** keep or drop the `Content-Signal: ai-train=no` line in `fixes/03`. This has no effect on search visibility.

**4.4 Connect measurement.** *(Owner + developer)*
- **How:**
  - give the service account Search Console access with the `webmasters.readonly` scope;
  - add a Google API key for PageSpeed Insights and CrUX;
  - then run `/seo google https://click.oshads.com`.
- **Why:** this is the only way to confirm that step 1.1 fixed indexing.

**4.5 Optional: low-priority hardening.**
- Add `includeSubDomains` to HSTS.
- Tighten the CSP and add a Permissions-Policy header.
- Add an IndexNow key for Bing.
- 301 trailing-slash URLs to the slashless version.

---

## 5. Timeline at a Glance

```
Week:      1        2        3        4        5        6        7        8
Phase 0  ██
Phase 1  ████████
Phase 2           ████████████████
Phase 3                    ████████████████████████
Phase 4                             ████████████████████████████████
Recheck                                       ▲ 2027-01-06
```

## 6. How You'll Know It Worked

| By | Check | Target |
|---|---|---|
| End of week 1 | `curl` checks for steps 1.2, 1.4, 1.5 and 1.6 | All pass |
| End of week 3 | Lighthouse mobile on 4 templates | LCP under 2.5 s, CLS under 0.1 |
| 2027-01-06 | Search Console: app URLs no longer listed under "Duplicate" or "Soft 404"; sitemap shows "Success" with 53 URLs | Both true |
| 2027-01-06 | Re-run the 9 search checks in GEO-REPORT §3 | Brand query resolves to OshAds; at least 1 topical citation |
| 2027-01-06 | `/seo audit https://click.oshads.com` | Score of 70+ |

## 7. Still to Confirm Before Publishing Anything

- The lender KFS figures and NBFC registrations (step 0.2).
- Named authors and reviewers, and their credentials.
- Per-post images, `sameAs` URLs and the contact email.
- The registered-agent status of the Lewes address.
- The RBI Directions URL in `fixes/05`.
- The betting page's legal status.
- Whether the listing copy was taken from the Play Store.
