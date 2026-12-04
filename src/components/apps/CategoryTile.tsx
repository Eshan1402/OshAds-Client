import { ArrowUpRight } from 'lucide-react'
import { memo } from 'react'
import { Link } from 'react-router-dom'
import type { Category } from '@/types'
import { cn } from '@/utils/cn'
import { DynamicIcon } from '@/components/ui/DynamicIcon'

export const CategoryTile = memo(function CategoryTile({
  category,
  count,
  size = 'md',
}: {
  category: Category
  count?: number
  size?: 'md' | 'lg'
}) {
  return (
    <Link
      data-reveal
      to={`/categories/${category.slug}`}
      className={cn(
        'group flex h-full flex-col rounded-[26px] border border-line bg-surface transition-[transform,box-shadow,border-color] duration-700 ease-[var(--ease-out-expo)] hover:-translate-y-1 hover:border-line-strong hover:shadow-[0_30px_60px_-36px_rgb(28_24_18/0.4)]',
        size === 'lg' ? 'min-h-52 p-7' : 'min-h-36 p-5',
      )}
    >
      <div className="flex items-start justify-between">
        <span className={cn('grid place-items-center rounded-2xl', size === 'lg' ? 'size-12' : 'size-10')} style={{ background: `${category.colors[0]}1a`, color: category.colors[1] }}>
          <DynamicIcon name={category.icon} className="size-5" />
        </span>
        <span className="grid size-9 place-items-center rounded-full bg-surface-2 text-fg transition-[background-color,color,transform] duration-700 ease-[var(--ease-heavy)] group-hover:rotate-45 group-hover:bg-accent group-hover:text-white" aria-hidden>
          <ArrowUpRight className="size-4" />
        </span>
      </div>
      <span className="mt-auto pt-6">
        <span className={cn('serif block text-fg', size === 'lg' ? 'text-[32px]' : 'text-[24px]')}>{category.name}</span>
        {size === 'lg' && <span className="mt-1.5 line-clamp-2 block text-sm leading-relaxed text-muted">{category.description}</span>}
        {count !== undefined && <span className="num mt-2 block text-xs font-medium text-subtle">{count} {count === 1 ? 'app' : 'apps'}</span>}
      </span>
    </Link>
  )
})
