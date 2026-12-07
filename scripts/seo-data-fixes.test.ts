import assert from 'node:assert/strict'
import { test } from 'node:test'

process.env.DB_PATH = ':memory:'
const { fixApp, strip } = await import('./seo-data-fixes')

test('strips only the unverified Chinmay claims, keeping the rest word for word', () => {
  const text = 'Instant personal loans.\nInterest Rate: starts from 28% p.a.\nAnnual Percentage Rate (APR): 26% to 36%\nChinmay is an RBI-approved NBFC, registration No. B.01.00558. Apply in minutes.\nFor example, ₹27,463 is disbursed and ₹34,142 repaid.'
  assert.equal(strip(text), 'Instant personal loans.\nApply in minutes.')
})

test('leaves apps other than Chinmay, and clean Chinmay records, untouched', () => {
  const base = { slug: 'navi', name: 'Navi', tagline: 'Loans at 28% p.a.', description: '', benefits: [], features: [] }
  assert.equal(fixApp(base as never), null)
  assert.equal(fixApp({ ...base, slug: 'chinmay', name: 'Chinmay', tagline: 'Loans' } as never), null)
  const fixed = fixApp({ ...base, slug: 'chinmay', name: 'Chinmay', benefits: ['Fast', 'APR 26% to 36%'] } as never)
  assert.deepEqual(fixed?.benefits, ['Fast'])
})

test('the duplicate Chinmay listing is paused (not deleted), once', () => {
  const dup = { slug: 'chinmay-personal-loan-app', name: 'Chinmay - Personal Loan App', status: 'live', tagline: '', description: '', benefits: [], features: [] }
  assert.equal(fixApp(dup as never)?.status, 'paused')
  assert.equal(fixApp({ ...dup, status: 'paused' } as never), null)
})
