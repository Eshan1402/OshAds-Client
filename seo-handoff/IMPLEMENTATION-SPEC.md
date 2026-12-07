# click.oshads.com: SEO Implementation Spec

*Source: SEO audit of https://click.oshads.com, 2026-12-07 (score 55/100, target 70+). Written for the developer or Claude Code session that owns the site's codebase. All copy lives in `CONTENT.md`; ready-made files live in `fixes/`.*

## How the Site Looks to Search Engines Today (Measured)

- **The site is a Vite + React SPA.** The server sends a small "crawl-copy" HTML stub, and React then replaces it in the browser. Google renders JavaScript; Bing, AI crawlers and link previews mostly don't. Many fixes below therefore have to land **in the server-sent HTML**, not only in React.
- **App pages:** all 13 `/app/*` URLs render in a browser as the same 18+ age-gate screen (about 184 words). The listing text exists only in the server stub.
- **Titles and H1s:** they change after JavaScript runs on 25 and 28 of 58 pages respectively.
- **Legal pages:** `/privacy`, `/terms`, `/contact` and `/disclosure` return 404. The privacy, terms and disclosure text exists only as JavaScript-rendered sections of `/about`.
- **Sitemap:** `sitemap.xml` uses the invalid namespace `xmlns="x2"`, lists `/app/payme` twice, and stamps every hub page with the build date as `lastmod`.
- **Speed:** lab LCP is 5–7 s and CLS is 0.316. The causes are 5 render-blocking Google Font families, logos without width/height, about 229 KB of base64-inlined logos, a lazy-loaded first image, and about 750 KB of JavaScript module-preloaded on the homepage.

## Ground Rules

1. **Don't invent facts.** Every lender figure (APR, fees, NBFC, registration number), person's name, email, date or credential is either already verified in this spec or written as `{{TO CONFIRM: ...}}`. Keep those placeholders, never fill them with guesses, and list them all in your final report.
2. **Don't ship placeholders to users.** If a page would show a `{{TO CONFIRM}}` value, guard it so the value isn't rendered. Use whatever pattern the codebase already has, or hide that block when the value is missing. Report what's hidden.
3. **Follow the codebase's existing patterns** (router, head manager, components, data files). Don't add dependencies unless a task requires one (only T8 may).
4. **Work on a new branch.** Don't deploy, push or merge without the owner's say-so.
5. **Don't touch:** `/dashboard`, `/login`, the rewards and coins logic, or tracking and attribution code.
6. **Owner decisions, not yours:** the betting category's legal status, noindexing news posts, and the robots `ai-train` choice. Implement only what this spec states, and leave the rest as flagged options.

## Tasks

Do them in this order. Each task ends with an acceptance check you can run locally, for example the build output plus `curl` against a local preview server.

### Phase 1: Accuracy and Indexing (Must-Have)

**T1. Remove the contradicting Chinmay rate claims.** *(Critical)*
- **Find:** the data or content for `chinmay` and `chinmay-personal-loan-app`. Search the code for `26%`, `36%`, `28% p.a.` and `B.01.00558`.
- **Change:** remove the "Interest Rate: starts from 28% p.a." line, the "Annual Percentage Rate (APR): 26% to 36%" line, and the worked example. Replace them with the "Cost: not yet verified" block in CONTENT.md §6. Remove the unverified "RBI-approved NBFC, registration No. …" claim, or move it into the `{{TO CONFIRM}}` lender field.
- **Why:** the page's own example (₹27,463 disbursed, ₹34,142 repaid over 10–11 months) implies an APR of about 46–50%, so the stated 26–36% is impossible.
- **Accept:** `grep -rn "26% to 36%\|28% p.a" src` finds nothing in shipped content.

**T2. Show app listings to everyone; gate only the install action.** *(Critical)*
- **Find:** the `/app/:slug` route component and the 18+ age-gate component that wraps it.
- **Change:** always render the listing (name, category, description, developer, official store link and disclosure). Show the 18+ confirmation **only when the user clicks Install/Get/the reward CTA**, as a modal or an inline confirm. Don't use an overlay that replaces the content.
- **Accept:** in a browser render of `/app/payme`, the visible text includes the listing description, and the word count is roughly equal to the server HTML's count (about 690), not about 184.

**T3. Create standalone, server-rendered legal pages.**
- **Find:** the router, the `/about` page (the existing "Advertising disclosure" and "Privacy and terms" sections live there), the footer, and the server or crawl-copy HTML stub generator.
- **Change:** add the routes `/privacy`, `/terms`, `/disclosure` and `/contact`, using the copy in CONTENT.md §1–4.
  - **Privacy:** before writing it, inspect the codebase for every data flow (accounts and login, wallet and coins, analytics and pixels, cookies and localStorage, third-party SDKs, install attribution, forms) and make the policy describe exactly those. Mark it `{{LEGAL REVIEW}}` at the top of the content file (not on the rendered page).
  - **Footer:** link all four pages, plus "How we review apps" from T9, on every page.
  - **`/about`:** replace the old sections with a short summary and links to the new pages.
- **Accept:**
  - Each of the four routes returns 200, and its **server-sent HTML** contains the page's H1 and body text.
  - The footer links appear in the server HTML of `/`.

**T4. Add the disclosure next to rewards and on paid listings.**
- **Find:** the app card and listing components, the reward badge ("20 Osh coins"), and the data field that marks paid or sponsored apps. If no such field exists, add a boolean `sponsored` to the app data, default it to `false`, and report that the owner must set it.
- **Change:**
  - Show the "Sponsored" label (CONTENT.md §5) on paid listings.
  - Show the one-line reward disclosure next to every reward badge, and once on every `/app/*` page.
  - Put the homepage disclosure line in the server HTML.
- **Accept:** the server HTML of `/app/navi` contains the reward disclosure sentence.

**T5. Replace the sitemap.**
- **Find:** the sitemap generator (search for `xmlns="x2"` or `sitemap`).
- **Change:** fix the generator so its output matches `fixes/06-sitemap.xml`:
  - namespace `http://www.sitemaps.org/schemas/sitemap/0.9`;
  - each URL once;
  - leave out `/app/chinmay-personal-loan-app` and the 6 empty categories (`entertainment`, `food`, `lifestyle`, `mobility`, `shopping`, `social`);
  - emit `<lastmod>` **only** from a real content date (a post's `dateModified`, an app record's updated date), never the build time;
  - generate it from the route list or data, so new apps and posts appear automatically.

  If no generator exists, ship `fixes/06-sitemap.xml` as a static file and say so.
- **Accept:** `xmllint --noout` passes; the output has 53 URLs, 0 duplicates, and no `lastmod` equal to today on hub, category or game URLs.

**T6. Noindex the empty categories (server-side).**
- **Change:** when a category has 0 listings, output `<meta name="robots" content="noindex, follow">` **in the server HTML**, and drop it from the sitemap automatically. Also stop meta descriptions saying "0 X apps"; use the descriptions in `fixes/04-titles-and-descriptions.csv`.
- **Accept:** the server HTML of `/categories/food` contains the noindex tag, and `/categories/loans` doesn't.

**T7. 301 the duplicate Chinmay URL.**
- **Change:** add a permanent redirect from `/app/chinmay-personal-loan-app` to `/app/chinmay` in the hosting or server config (Vercel, Netlify, Nginx, Cloudflare `_redirects`, whatever the project uses), and remove the duplicate record from the app data.
- **Accept:** `curl -I` returns `301` with `Location: /app/chinmay`.

### Phase 2: Rendering and Speed

**T8. Prerender the public routes.** *(Biggest single technical fix)*
- **Change:** generate static HTML at build time for `/`, `/about`, `/blog`, `/blog/*`, `/app/*`, `/categories`, `/categories/*`, `/games`, `/games/*`, `/explore`, `/brands`, `/trending`, `/rewards`, and the new T3/T9 pages. Choose the lightest option that fits the existing setup, such as a Vite prerender plugin, `vite-react-ssg`, or Vike in prerender mode. Keep `/dashboard` and `/login` client-only. The prerendered HTML must include the head (title, meta, canonical, JSON-LD), nav, footer and main content. This replaces the hand-maintained crawl-copy stub; delete the stub once parity is confirmed.
- **Accept:**
  - The built HTML for `/about`, `/blog/rbi-digital-lending-rules-loan-apps` and `/app/payme` contains the full body text and footer links.
  - A route not in the prerender list still works client-side.

**T9. One title and one H1 per page.**
- **Find:** the head manager (`useMeta`, react-helmet or similar) and each page's H1.
- **Change:** the server or prerendered title and H1 must equal the client ones. Use the proposed titles and descriptions in `fixes/04-titles-and-descriptions.csv`, but skip any cell containing `TO CONFIRM` and keep the current value there. For other pages, keep the current server title, which is more descriptive. Specific cases:
  - Home H1: use "Discover apps. Play games. Earn rewards."
  - `/about` H1: "About OshAds", not "Creativity that converts…".
  - Game pages: H1 is the game name. `/games/snake` currently renders no H1.
  - App titles: keep the category, e.g. "Payme — Small Loans · OshAds".
- **Accept:** for 5 sample routes, the title and H1 are identical in the server HTML and after hydration.

**T10. Core Web Vitals.**
- **Change:**
  - Self-host the fonts (cut from 5 families to at most 3) with `font-display: swap` and `<link rel="preload">` for the main weight. Remove the render-blocking Google Fonts `<link>`.
  - Add explicit `width` and `height` to every logo and image.
  - Reserve the hero's height so it doesn't shift.
  - Make the first above-the-fold image eager with `fetchpriority="high"`.
  - Serve app logos as static files (e.g. `/logos/*.webp`) instead of base64 data URIs.
  - Code-split heavy routes (games, dashboard) so the homepage doesn't module-preload them.
- **Accept:** Lighthouse mobile on `/`, `/app/payme`, one blog post and `/games` gives LCP under 2.5 s and CLS under 0.1. Report before and after numbers.

**T11. Images and accessibility.**
- **Change:** use the app name as `alt` on logos shown without a visible name (the hero logo orbit). Keep `alt=""` where the name is already next to the logo. Make the mobile cookie banner a slim bottom bar, under about 15% of the viewport, that doesn't cover the age-gate or CTA buttons.
- **Accept:** at a 375×812 viewport, the banner doesn't overlap any button.

### Phase 3: Content Templates (Code + Copy)

**T12. "How we review apps" page.** Add the route `/how-we-review`, server-rendered, with the copy in CONTENT.md §7. Link it from the homepage "Every app checked" block, every `/app/*` page and the footer.

**T13. App listing template.**
- **Change:** restructure `/app/:slug` to render the fields in CONTENT.md §6 from the app data, adding fields to the data model as needed:
  - `lender` and `lenderRegNo`;
  - `rbiLinks`;
  - `aprRange`, `fees` and `kfsUrl`;
  - `permissions`;
  - `grievanceContact`;
  - `pros` and `cons`;
  - `reviewedBy` and `reviewedOn`.

  Render a block only when its field has a value. Show "Not yet verified by OshAds" for empty cost fields on loan apps.
- **Lender copy:** move the existing lender-written copy (Chinmay, Jar, Payme, CredMe) into a clearly labelled "From the developer" quote block. Don't delete it.
- **Jar:** move it out of "Small Loans" into a savings or investing category. Create one if needed, following the existing category pattern.
- **Accept:** `/app/payme` renders the structured fields, and any missing field is hidden, not printed as a placeholder.

**T14. Bylines, sources and dates on blog posts.**
- **Change:** extend the post data and template with `author` (name, role, bio link), `reviewedBy`, `sources[]` (title and URL), `datePublished` and `dateModified`. All of these must render in the server HTML. Show "Updated [date]" when `dateModified` is later than `datePublished`. Add the source lists from CONTENT.md §8 to the 5 money posts. The author and reviewer stay `{{TO CONFIRM}}`; until they're filled, keep the current "OshAds team" byline.
- **Accept:** the server HTML of `/blog/rbi-digital-lending-rules-loan-apps` contains at least 2 `<a href>` links to `rbi.org.in`, `sachet.rbi.org.in` or `cybercrime.gov.in`, plus a visible date.

**T15. Game pages.** Give each `/games/:slug` page its own H1 and a slot for a 150–300-word intro, using the template in CONTENT.md §9. Link it to the matching tips post where one exists (`/blog/block-puzzle-strategy` to `blocks`, `/blog/color-sort-tips` to `colorsort`). Leave the intro text as `{{TO WRITE}}` content entries; don't generate game copy you can't verify against the game's actual controls. If you can read the controls from the game code, write the intro from that.

**T16. Loans comparison table.** On `/categories/loans`, add a table generated from the app data: App, Lender (NBFC/bank), APR range, Upfront fees, Official link. Missing values show "Not verified". Add an "Updated [date]" line from the latest `reviewedOn`.

### Phase 4: Structured Data and Housekeeping

**T17. JSON-LD.** Output it in the server HTML, generated from data rather than hard-coded:
- `/`: `fixes/01-organization-schema.jsonld` (Organization + WebSite with `@id`, legalName, address and the PNG logo `/brand/oshads-logo.png`, 398×128).
- Blog posts: `fixes/02-article-schema.jsonld` as the template:
  - `headline`, dates, `publisher` inline with the PNG logo;
  - `author` as a Person only when `author` is set, otherwise the Organization;
  - add `image` only when the post has its own image.
- `/app/*`: `fixes/02b-app-listing-schema.jsonld` pattern (WebPage + `about: SoftwareApplication`, no ratings or prices).
- `/categories/*`: `fixes/02c-collectionpage-category-schema.jsonld` pattern.
- `/about`: `AboutPage`. `/blog` and `/categories`: `CollectionPage`.
- Replace every `favicon.svg` used as `logo` or `publisher.logo` with the PNG.
- Keep the existing BreadcrumbList, VideoGame and FAQPage markup. Change VideoGame `priceCurrency` from USD to INR, or drop the offer if it's free.
- **Never add:** `aggregateRating`, `review` or HowTo.
- **Accept:** each page's JSON-LD parses, and no `logo` points to `favicon.svg`.

**T18. robots.txt and llms.txt.** Leave `robots.txt` as is, except: add the `Content-Signal` line from `fixes/03-robots-or-llms.txt` **only if the owner confirms `ai-train=no`**, and otherwise report it as pending. In `llms.txt`, remove the duplicate `/app/payme` and add About, How we review, and Disclosure links.

**T19. Security headers and trailing slash (low priority).**
- Add `includeSubDomains` to HSTS **only if the owner confirms** every `*.oshads.com` subdomain serves HTTPS.
- Add `object-src 'none'; base-uri 'self'` to the CSP.
- Add a `Permissions-Policy` header (camera=(), microphone=(), geolocation=()).
- 301 trailing-slash URLs to the slashless version.

## What Not to Do

- Don't remove the age check entirely. Move it to the install action.
- Don't create a Google Business Profile, map listing or LocalBusiness schema. The Lewes, DE address is the LLC's legal address, not a customer location.
- Don't add FAQPage to new pages for SEO, and don't add HowTo or fake ratings.
- Don't noindex or delete the news posts, and don't change `/categories/betting` beyond T6/T9. Both are owner decisions.

## Final Report Required From You

When you're done, report:
1. Each task's status (done, partial or skipped) with the reason, and the files changed.
2. The acceptance-check output for each task.
3. Every `{{TO CONFIRM}}` and `{{TO WRITE}}` left in the code or content, and which UI blocks are hidden until it's filled.
4. Any data-model fields added, and what the owner needs to fill in.
5. Before and after Lighthouse numbers (T10).
