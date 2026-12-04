import { Download, Search } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { countryName } from '@/data/geo'
import { useDebounce } from '@/hooks/useDebounce'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { useQuery } from '@/hooks/useQuery'
import { campaignRunning } from '@/lib/recommend'
import { ApiError } from '@/services/api'
import { appsService } from '@/services/appsService'
import { campaignsService } from '@/services/campaignsService'
import { clientsService } from '@/services/clientsService'
import { downloadFile, toCSV } from '@/utils/csv'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { ErrorState, Skeleton } from '@/components/ui/Feedback'
import { Input } from '@/components/ui/Form'
import { SegmentedControl, Tabs } from '@/components/ui/SegmentedControl'
import { PageHeader } from '@/components/layout/DashboardLayout'
import { PageTransition } from '@/components/layout/PageTransition'

interface Change { ts: number; user: string; kind: string; docId: string; docName: string; field: string; before: string | null; after: string | null }

async function loadChanges(): Promise<Change[]> {
  const res = await fetch('/api/changes')
  if (!res.ok) throw new ApiError('Couldn’t load the change history.', res.status)
  return res.json()
}

const KIND_LABEL: Record<string, string> = { campaigns: 'Campaign', apps: 'App', clients: 'Brand', reports: 'Report', team: 'Team' }
const stamp = (ts: number) => new Date(ts).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })
const today = () => new Date().toISOString().slice(0, 10)

/** One sheet with every campaign and app, and the history of every change made to them. Both download as CSV for Excel or Google Sheets. */
export default function MasterSheetPage() {
  useDocumentTitle('Master sheet')
  const [tab, setTab] = useState<'sheet' | 'changes'>('sheet')
  return (
    <PageTransition>
      <PageHeader title="Master sheet" description="Every campaign and app in one place, and a record of every change: who made it, when, and what it was before." />
      <Card className="overflow-hidden">
        <Tabs className="px-3" tabs={[{ value: 'sheet', label: 'Campaigns & apps' }, { value: 'changes', label: 'Change history' }]} value={tab} onChange={setTab} />
        {tab === 'sheet' ? <Sheet /> : <History />}
      </Card>
    </PageTransition>
  )
}

function Sheet() {
  const camps = useQuery('campaigns:list:sheet', () => campaignsService.list({ includeArchived: true }))
  const apps = useQuery('apps:all:admin', () => appsService.list({ includeHidden: true }))
  const clients = useQuery('clients:list:sheet', () => clientsService.list())
  const [show, setShow] = useState<'live' | 'all'>('live')
  const [q, setQ] = useState('')
  const dq = useDebounce(q, 150).trim().toLowerCase()

  const rows = useMemo(() => {
    if (!camps.data || !apps.data || !clients.data) return null
    const app = new Map(apps.data.map((a) => [a.id, a]))
    const brand = new Map(clients.data.map((c) => [c.id, c.name]))
    const withCampaign = new Set(camps.data.map((c) => c.appId))
    const campaignRows = camps.data.map((c) => {
      const a = app.get(c.appId)
      return {
        live: campaignRunning(c), link: `/dashboard/campaigns/${c.id}`,
        'Campaign ID': c.id, Campaign: c.name, App: a?.name ?? c.appId, Brand: brand.get(c.clientId) ?? c.clientId,
        Live: campaignRunning(c) ? 'Yes' : 'No', Status: c.status, Model: c.payoutModel, Bid: c.bid, Budget: c.budget || 'No cap',
        Spent: c.spent, 'Daily cap': c.dailyCap || 'No cap', Start: c.startDate, End: c.endDate,
        Countries: c.targeting.countries.map(countryName).join('; '), Clicks: c.clicks, Downloads: c.downloads, 'Tracking URL': c.tracking.trackingUrl,
      }
    })
    // Apps with no campaign at all still belong on the master sheet, so nothing goes missing.
    const appRows = apps.data.filter((a) => !withCampaign.has(a.id)).map((a) => ({
      live: false, link: `/dashboard/apps/${a.id}`,
      'Campaign ID': '', Campaign: 'No campaign', App: a.name, Brand: brand.get(a.clientId) ?? a.clientId,
      Live: 'No', Status: '', Model: '', Bid: '', Budget: '', Spent: '', 'Daily cap': '', Start: '', End: '', Countries: '', Clicks: '', Downloads: '', 'Tracking URL': '',
    }))
    return [...campaignRows, ...appRows]
  }, [camps.data, apps.data, clients.data])

  const visible = rows?.filter((r) => (show === 'all' || r.live) && (!dq || `${r.Campaign} ${r.App} ${r.Brand} ${r['Campaign ID']}`.toLowerCase().includes(dq)))
  const columns = ['Campaign', 'App', 'Brand', 'Live', 'Status', 'Model', 'Bid', 'Budget', 'Spent', 'Start', 'End', 'Countries', 'Downloads'] as const
  const download = () => visible && downloadFile(`oshads-master-sheet-${today()}.csv`, toCSV(visible.map(({ live: _l, link: _k, ...r }) => r)))
  const error = camps.error ?? apps.error ?? clients.error

  if (error) return <ErrorState error={error} onRetry={() => { camps.refetch(); apps.refetch(); clients.refetch() }} className="m-5" />
  return (
    <>
      <div className="flex flex-col gap-2 border-b border-line p-4 sm:flex-row sm:items-center">
        <div className="sm:w-72"><Input inputSize="sm" leftIcon={<Search />} placeholder="Search campaign, app or brand" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search the master sheet" /></div>
        <SegmentedControl label="Show" size="sm" value={show} onChange={setShow} options={[{ value: 'live', label: `Live (${rows?.filter((r) => r.live).length ?? 0})` }, { value: 'all', label: `All (${rows?.length ?? 0})` }]} />
        <Button size="sm" variant="outline" className="sm:ml-auto" leftIcon={<Download className="size-4" />} onClick={download} disabled={!visible?.length}>Download CSV</Button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full whitespace-nowrap text-[13px]">
          <thead><tr className="border-b border-line text-left text-xs text-subtle">{columns.map((c) => <th key={c} className="px-4 py-2.5 font-medium">{c}</th>)}</tr></thead>
          <tbody>
            {!visible
              ? Array.from({ length: 6 }).map((_, i) => <tr key={i}><td colSpan={columns.length} className="px-4 py-2"><Skeleton className="h-6" /></td></tr>)
              : visible.length === 0
                ? <tr><td colSpan={columns.length} className="px-4 py-10 text-center text-muted">{show === 'live' ? 'No live campaigns right now. Switch to All to see everything.' : 'Nothing matches that search.'}</td></tr>
                : visible.map((r, i) => (
                    <tr key={`${r['Campaign ID']}:${r.App}:${i}`} className="border-b border-line last:border-0 hover:bg-fg/[0.02]">
                      {columns.map((c) => (
                        <td key={c} className="max-w-[260px] truncate px-4 py-2.5 text-fg">
                          {c === 'Campaign' ? <Link to={r.link} className="font-medium hover:text-accent-text">{r.Campaign}</Link>
                            : c === 'Live' ? <Badge tone={r.live ? 'success' : 'neutral'}>{r.Live}</Badge>
                            : String(r[c])}
                        </td>
                      ))}
                    </tr>
                  ))}
          </tbody>
        </table>
      </div>
    </>
  )
}

function History() {
  const { data, error, refetch } = useQuery('changes', loadChanges)
  const [q, setQ] = useState('')
  const dq = useDebounce(q, 150).trim().toLowerCase()
  const visible = data?.filter((c) => !dq || `${c.docName} ${c.user} ${c.field} ${c.before ?? ''} ${c.after ?? ''}`.toLowerCase().includes(dq))
  const download = () =>
    visible && downloadFile(`oshads-change-history-${today()}.csv`, toCSV(visible.map((c) => ({ When: stamp(c.ts), Who: c.user, Type: KIND_LABEL[c.kind] ?? c.kind, Name: c.docName, ID: c.docId, Field: c.field, Before: c.before ?? '', After: c.after ?? '' }))))

  if (error) return <ErrorState error={error} onRetry={refetch} className="m-5" />
  return (
    <>
      <div className="flex flex-col gap-2 border-b border-line p-4 sm:flex-row sm:items-center">
        <div className="sm:w-72"><Input inputSize="sm" leftIcon={<Search />} placeholder="Search changes" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search change history" /></div>
        <p className="text-xs text-subtle">Recorded from the moment this update went live. Latest 2,000 changes.</p>
        <Button size="sm" variant="outline" className="sm:ml-auto" leftIcon={<Download className="size-4" />} onClick={download} disabled={!visible?.length}>Download CSV</Button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-[13px]">
          <thead><tr className="border-b border-line text-left text-xs text-subtle">{['When', 'Who', 'What', 'Field', 'Before', 'After'].map((h) => <th key={h} className="whitespace-nowrap px-4 py-2.5 font-medium">{h}</th>)}</tr></thead>
          <tbody>
            {!visible
              ? Array.from({ length: 6 }).map((_, i) => <tr key={i}><td colSpan={6} className="px-4 py-2"><Skeleton className="h-6" /></td></tr>)
              : visible.length === 0
                ? <tr><td colSpan={6} className="px-4 py-10 text-center text-muted">No changes recorded yet. Edits to campaigns, apps, brands and team members will show up here.</td></tr>
                : visible.map((c, i) => (
                    <tr key={i} className="border-b border-line align-top last:border-0">
                      <td className="whitespace-nowrap px-4 py-2.5 text-muted">{stamp(c.ts)}</td>
                      <td className="whitespace-nowrap px-4 py-2.5 text-fg">{c.user}</td>
                      <td className="px-4 py-2.5 text-fg"><span className="text-subtle">{KIND_LABEL[c.kind] ?? c.kind} · </span>{c.docName}</td>
                      <td className="whitespace-nowrap px-4 py-2.5 font-medium text-fg">{c.field}</td>
                      <td className="max-w-[240px] break-words px-4 py-2.5 text-muted line-through decoration-danger/40">{c.before ?? '—'}</td>
                      <td className="max-w-[240px] break-words px-4 py-2.5 text-fg">{c.after ?? '—'}</td>
                    </tr>
                  ))}
          </tbody>
        </table>
      </div>
    </>
  )
}
