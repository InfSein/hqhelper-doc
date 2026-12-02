import { ArrowLeftIcon, ArrowRightIcon, ClockIcon } from '@phosphor-icons/react'
import { MANUAL_CHAPTERS, NAV_GROUPS } from '@/data/manual'
import type { ManualChapter } from '@/types/manual'
import { useScrollSpy } from '@/hooks/useScrollSpy'
import { MarkdownRenderer } from '@/components/content/MarkdownRenderer'
import { TableOfContents } from '@/components/layout/TableOfContents'

interface ChapterViewProps {
  chapter: ManualChapter
  onNavigate: (chapterId: string, sectionId?: string) => void
}

export function ChapterView({ chapter, onNavigate }: ChapterViewProps) {
  const sectionIds = chapter.headings.map((h) => h.id)
  const { activeSectionId, setActiveSectionId } = useScrollSpy(sectionIds, chapter.id)

  const currentIdx = MANUAL_CHAPTERS.findIndex((c) => c.id === chapter.id)
  const prevChapter = currentIdx > 0 ? MANUAL_CHAPTERS[currentIdx - 1] : null
  const nextChapter =
    currentIdx >= 0 && currentIdx < MANUAL_CHAPTERS.length - 1
      ? MANUAL_CHAPTERS[currentIdx + 1]
      : null
  const groupLabel = NAV_GROUPS.find((g) => g.id === chapter.groupId)?.label ?? '帮助文档'

  const handleJumpSection = (sectionId: string) => {
    setActiveSectionId(sectionId)
    window.location.hash = `#/guide/${chapter.id}#${sectionId}`
    const el = document.getElementById(sectionId)
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' })
      el.focus({ preventScroll: true })
    }
  }

  return (
    <div className="flex-1 min-w-0 flex justify-center gap-8 px-4 md:px-8 lg:px-10 py-8">
      <article className="w-full max-w-[780px] min-w-0 flex flex-col gap-6">
        <header className="pb-6 border-b border-[var(--border-subtle)] flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--ink-muted)]">
            <span>{groupLabel}</span>
            <span className="inline-flex items-center gap-1 font-mono-tabular">
              <ClockIcon size={14} />
              <span>预计阅读 {chapter.readingMinutes} 分钟</span>
            </span>
          </div>
          <h1 className="prose-heading text-2xl md:text-3xl font-bold tracking-tight text-[var(--ink-primary)] m-0">
            {chapter.title}
          </h1>
          <p className="prose-body text-base text-[var(--ink-secondary)] leading-relaxed m-0">
            {chapter.summary}
          </p>
        </header>

        <MarkdownRenderer content={chapter.content} />

        <footer className="pt-8 mt-4 border-t border-[var(--border-subtle)]">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {prevChapter ? (
              <button
                type="button"
                onClick={() => onNavigate(prevChapter.id)}
                className="text-left rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-elevated)] hover:border-[var(--border-strong)] p-4 cursor-pointer transition-colors"
              >
                <div className="inline-flex items-center gap-1 text-xs text-[var(--ink-muted)] mb-1">
                  <ArrowLeftIcon size={13} />
                  <span>上一章</span>
                </div>
                <div className="text-sm font-bold text-[var(--ink-primary)]">
                  {prevChapter.shortTitle}
                </div>
              </button>
            ) : (
              <div />
            )}

            {nextChapter && (
              <button
                type="button"
                onClick={() => onNavigate(nextChapter.id)}
                className="text-right rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-elevated)] hover:border-[var(--border-strong)] p-4 cursor-pointer transition-colors"
              >
                <div className="inline-flex items-center justify-end gap-1 text-xs text-[var(--ink-muted)] mb-1 w-full">
                  <span>下一章</span>
                  <ArrowRightIcon size={13} />
                </div>
                <div className="text-sm font-bold text-[var(--ink-primary)]">
                  {nextChapter.shortTitle}
                </div>
              </button>
            )}
          </div>
        </footer>
      </article>

      <TableOfContents
        chapterId={chapter.id}
        headings={chapter.headings}
        activeSectionId={activeSectionId}
        onJumpSection={handleJumpSection}
      />
    </div>
  )
}
