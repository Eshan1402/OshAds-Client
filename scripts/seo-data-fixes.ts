/**
 * One-time fixes to live app records from the SEO audit (seo-handoff/IMPLEMENTATION-SPEC.md, T1).
 * Prints every change first; writes nothing unless you pass --apply. Each change is logged to the change history.
 *
 *   npm run seo:data-fixes                                   (dry run, local)
 *   docker compose exec app npm run seo:data-fixes           (dry run, on the server)
 *   docker compose exec app npm run seo:data-fixes -- --apply
 */
import { allDocs, logChanges, putDoc } from '../server/db'
import type { MobileApp } from '../src/types'

/** T1: unverified rate, registration and worked-example claims in Chinmay's lender-written copy. */
export const UNVERIFIED = /26\s*%\s*(to|-|–)\s*36\s*%|28\s*%\s*p\.?\s*a|annual percentage rate|B\.01\.00558|RBI[- ]?(approved|registered)\s+NBFC|registration\s+no|₹\s?27,?463|₹\s?34,?142|\bfor example\b|\bexample:/i

/** Drops each line, list item or sentence that makes one of the claims; keeps everything else word for word. */
export function strip(text: string) {
  return text
    .split('\n')
    .flatMap((line) => {
      if (!UNVERIFIED.test(line)) return [line]
      const kept = line.split(/(?<=[.!?])\s+/).filter((s) => !UNVERIFIED.test(s)).join(' ')
      return kept.trim() ? [kept] : [] // a line that was only the claim goes entirely
    })
    .join('\n')
    .trim()
}

export function fixApp(app: MobileApp): MobileApp | null {
  if (!/chinmay/i.test(`${app.slug} ${app.name}`)) return null
  const next: MobileApp = {
    ...app,
    tagline: strip(app.tagline),
    description: strip(app.description),
    benefits: app.benefits.filter((b) => !UNVERIFIED.test(b)),
    features: app.features.filter((f) => !UNVERIFIED.test(`${f.title} ${f.description}`)),
  }
  return JSON.stringify(next) === JSON.stringify(app) ? null : next
}

if (process.argv[1]?.endsWith('seo-data-fixes.ts')) {
  const apply = process.argv.includes('--apply')
  let n = 0
  for (const app of allDocs<MobileApp>('apps')) {
    const next = fixApp(app)
    if (!next) continue
    n++
    console.log(`\n=== ${app.name} (/app/${app.slug}) ===`)
    for (const key of ['tagline', 'description', 'benefits', 'features'] as const) {
      if (JSON.stringify(app[key]) === JSON.stringify(next[key])) continue
      console.log(`--- ${key} before:\n${JSON.stringify(app[key], null, 2)}\n+++ ${key} after:\n${JSON.stringify(next[key], null, 2)}`)
    }
    if (apply) {
      putDoc('apps', next as never)
      logChanges('seo-data-fixes', 'apps', app as never, next as never)
    }
  }
  console.log(n ? `\n${n} app(s) ${apply ? 'updated' : 'would change. Run again with --apply to save.'}` : 'Nothing to change.')
}
