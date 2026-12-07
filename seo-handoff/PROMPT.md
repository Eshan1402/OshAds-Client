# Prompt for Claude Code (in the click.oshads.com codebase)

**Before you start:** copy this whole `handoff/` folder into the root of the site's repository as `seo-handoff/`. Then open Claude Code in that repository and paste everything inside the box below.

---

```
You are working on the codebase for https://click.oshads.com (OshAds, a Vite + React app-discovery site for India run by Oshads Media LLC). An SEO audit has been done. Your job is to implement its fixes in this codebase.

Read these files first, in full, before changing anything:
1. seo-handoff/IMPLEMENTATION-SPEC.md: the tasks (T1–T19), in order, each with an acceptance check
2. seo-handoff/CONTENT.md: all page copy, labels and templates to use
3. seo-handoff/fixes/: ready-made sitemap, JSON-LD, titles/descriptions CSV and robots.txt

Then do this:

Step 1: Explore and map. Find the router, the head/meta manager, the server or "crawl-copy" HTML stub and how it is generated, the app, blog, category and game data sources, the age-gate component, the footer, the sitemap and robots generation, and the hosting/redirect config. Write me a short map: for each task T1–T19, list the files it will touch. If the codebase differs from what the spec assumes, say so and propose the adjustment. Stop and wait for my OK before editing.

Step 2: Implement on a new branch (seo/audit-fixes), phase by phase: Phase 1 (T1–T7), then Phase 2 (T8–T11), then Phase 3 (T12–T16), then Phase 4 (T17–T19). Make one commit per task with a clear message. After each phase, run the build and that phase's acceptance checks against a local preview, and show me the results before starting the next phase.

Rules you must follow:
- Never invent facts. Lender APRs, fees, NBFC names and registration numbers, people's names, emails, dates, credentials and reward rules stay as {{TO CONFIRM: ...}} placeholders exactly as the spec says. Never render a placeholder to users: hide that block until the value exists.
- For /privacy, read the actual code (analytics, cookies and localStorage, auth, wallet and coins, attribution, third-party SDKs) and describe only what it really does. Fill the {{FROM CODE: ...}} parts from that.
- Anything search engines must see (titles, H1s, body text, footer links, legal pages, disclosure, robots meta, JSON-LD) must be in the server or prerendered HTML, not only after JavaScript runs. Verify with the built HTML or curl, not only the browser.
- Reuse the existing components, styles and patterns. Add a dependency only for prerendering (T8), and choose the lightest option that fits.
- Don't touch /dashboard, /login, the rewards and coins logic, or tracking/attribution code, apart from adding the disclosure text.
- Don't deploy, push or merge. Don't make owner decisions: the betting category, noindexing news posts, robots ai-train and HSTS includeSubDomains stay flagged for me.
- Don't add aggregateRating, review or HowTo schema, LocalBusiness schema, or any fake data.

When you finish, give me the final report described at the end of IMPLEMENTATION-SPEC.md: task status, acceptance-check output, every remaining placeholder and what it hides, the data fields I need to fill in, and before/after Lighthouse numbers.
```

---

## After It Finishes: Your Checklist

1. **Fill in the placeholders** it lists: emails, the grievance officer, author and reviewer names, reward rules, and each lender's NBFC, APR and fees from its Key Facts Statement.
2. **Get the legal sign-off** on `/privacy` and `/terms`, and on the `/categories/betting` decision.
3. **Mark the sponsored apps** in the data (the `sponsored` flag).
4. **Deploy**, then:
   - resubmit `https://click.oshads.com/sitemap.xml` in Search Console;
   - run the Rich Results Test on `/` and one blog post.
5. **Off-site (not code):** create LinkedIn and X profiles for OshAds with the same one-line bio, then ask Claude Code to add their URLs to `sameAs` in the Organization JSON-LD.
6. **Re-audit on 2027-01-06** with `/seo audit https://click.oshads.com`. The target is a score of 70+.
