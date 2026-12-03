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
        'group flex flex-col justify-between rounded-2xl border border-line bg-surface p-4 transition-[border-color,box-shadow] duration-200 hover:border-line-strong hover:shadow-[0_16px_32px_-24px_rgb(11_21_38/0.45)]',
        size === 'lg' ? 'min-h-40 sm:p-5' : 'min-h-32',
      )}
    >
      {/* The category's own colour, used once and softly, so tiles stay calm side by side. */}
      <span className="grid size-10 place-items-center rounded-xl" style={{ background: `${category.colors[0]}1f`, color: category.colors[1] }}>
        <DynamicIcon name={category.icon} className="size-5" />
      </span>
      <span className="mt-4">
        <span className="flex items-center justify-between text-[15px] font-bold text-fg">
          {category.name}
          <ArrowRight className="size-4 text-subtle transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-accent-text" aria-hidden />
        </span>
        {size === 'lg' ? (
          <span className="mt-1 line-clamp-2 block text-xs text-subtle">{category.description}</span>
        ) : (
          count !== undefined && <span className="num mt-0.5 block text-xs text-subtle">{count} apps</span>
        )}
      </span>
    </Link>
  )
})
