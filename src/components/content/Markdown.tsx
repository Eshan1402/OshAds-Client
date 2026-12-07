import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { cn } from '@/utils/cn'

const TOKEN = /(\[[^\]]+\]\((?:\/|https:\/\/)[^)\s]*\)|\*\*[^*]+\*\*)/
const LIST_ITEM = /^(- |\d+\. )/

/** `[text](/link)` becomes a router link, `[text](https://…)` an outside link in a new tab, `**text**` bold. */
function inline(text: string) {
  return text.split(TOKEN).map((part, i): ReactNode => {
    const bold = /^\*\*([^*]+)\*\*$/.exec(part)
    if (bold) return <strong key={i} className="font-semibold text-fg">{bold[1]}</strong>
    const m = /^\[([^\]]+)\]\(([^)]*)\)$/.exec(part)
    if (!m) return part
    const cls = 'font-medium text-accent-text underline underline-offset-2'
    return m[2].startsWith('/') ? <Link key={i} to={m[2]} className={cls}>{m[1]}</Link> : <a key={i} href={m[2]} target="_blank" rel="noopener noreferrer" className={cls}>{m[1]}</a>
  })
}

/** The site's light markdown (## headings, blank-line paragraphs, - and 1. lists, links, **bold**), used by the blog and category guides. */
export function Markdown({ text, className }: { text: string; className?: string }) {
  return (
    <div className={cn('space-y-6 text-[17px] leading-[1.8] text-muted', className)}>
      {text.split('\n\n').map((block, i) => {
        if (block.startsWith('## ')) return <h2 key={i} className="pt-6 text-[26px] font-semibold leading-tight tracking-[-0.03em] text-fg">{block.slice(3)}</h2>
        if (LIST_ITEM.test(block)) {
          const List = block.startsWith('- ') ? 'ul' : 'ol'
          return <List key={i} className={cn('space-y-3 pl-5 marker:text-accent-text', List === 'ul' ? 'list-disc' : 'list-decimal')}>{block.split('\n').map((li, j) => <li key={j}>{inline(li.replace(LIST_ITEM, ''))}</li>)}</List>
        }
        return <p key={i}>{inline(block)}</p>
      })}
    </div>
  )
}
