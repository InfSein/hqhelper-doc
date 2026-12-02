import type { TocHeading } from '@/types/manual'

interface TableOfContentsProps {
  chapterId: string
  headings: TocHeading[]
  activeSectionId: string
  onJumpSection: (sectionId: string) => void
}

export function TableOfContents({
  chapterId,
  headings,
  activeSectionId,
  onJumpSection,
}: TableOfContentsProps) {
  if (!headings.length) return null

  return (
    <aside className="hidden xl:block w-[220px] shrink-0">
      <div className="sticky top-[84px] py-2">
        <div className="text-xs font-semibold text-[var(--ink-muted)] px-3 mb-2.5">
          本页目录
        </div>
        <nav aria-label="本页章节目录" className="toc-nav flex flex-col gap-0.5">
          {headings.map((heading) => {
            const isActive = activeSectionId === heading.id
            return (
              <a
                key={heading.id}
                href={`#/guide/${chapterId}#${heading.id}`}
                onClick={(e) => {
                  e.preventDefault()
                  onJumpSection(heading.id)
                }}
                aria-current={isActive ? 'true' : 'false'}
                className={`toc-link block px-3 py-1.5 text-xs rounded-r-md border-l-2 border-transparent text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] no-underline transition-colors ${
                  isActive ? 'target-current' : ''
                }`}
              >
                {heading.title}
              </a>
            )
          })}
        </nav>
      </div>
    </aside>
  )
}
