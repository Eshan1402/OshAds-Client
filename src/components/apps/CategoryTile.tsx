import { ArrowRight } from 'lucide-react'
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
      to={`/categories/${category.slug}`}
      className={cn(
        'group flex h-full flex-col rounded-3xl border border-line bg-surface transition-[border-color,box-shadow,transform] duration-300 ease-[var(--ease-out-expo)] hover:-translate-y-1 hover:border-line-strong hover:shadow-[0_24px_48px_-28px_rgb(10_20_48/0.45)]',
        size === 'lg' ? 'min-h-52 p-7' : 'min-h-36 p-5',
      )}
    >
      <div className="flex items-start justify-between">
        <span className={cn('grid place-items-center rounded-2xl', size === 'lg' ? 'size-12' : 'size-10')} style={{ background: `${category.colors[0]}1a`, color: category.colors[1] }}>
          <DynamicIcon name={category.icon} className="size-5" />
        </span>
        <span className="grid size-9 place-items-center rounded-full border border-line text-fg transition-colors duration-300 group-hover:border-accent group-hover:bg-accent group-hover:text-white" aria-hidden>
          <ArrowRight className="size-4" />
        </span>
      </div>
      <span className="mt-auto pt-6">
        <span className={cn('block font-semibold tracking-[-0.01em] text-fg', size === 'lg' ? 'text-lg' : 'text-[15px]')}>{category.name}</span>
        {size === 'lg' && <span className="mt-1.5 line-clamp-2 block text-sm leading-relaxed text-muted">{category.description}</span>}
        {count !== undefined && <span className="num mt-2 block text-xs font-medium text-subtle">{count} {count === 1 ? 'app' : 'apps'}</span>}
      </span>
    </Link>
  )
})
