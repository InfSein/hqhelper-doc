import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowRightIcon, MagnifyingGlassIcon, XIcon } from '@phosphor-icons/react'
import { buildSearchIndex } from '@/data/manual'
import type { SearchEntry } from '@/types/manual'
import { Z_INDEX } from '@/constants/zIndex'

interface SearchDialogProps {
  open: boolean
  onClose: () => void
  onSelectResult: (chapterId: string, sectionId?: string) => void
}

const KIND_LABELS: Record<SearchEntry['kind'], string> = {
  chapter: '章节',
  section: '小节',
  faq: '常见问答',
}

export function SearchDialog({ open, onClose, onSelectResult }: SearchDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const pressedOutsideRef = useRef(false)
  const [query, setQuery] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)

  const allEntries = useMemo(() => buildSearchIndex(), [])

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) {
      return allEntries.filter((e) => e.kind === 'chapter').slice(0, 9)
    }
    return allEntries
      .filter((entry) => {
        return (
          entry.title.toLowerCase().includes(q) ||
          entry.snippet.toLowerCase().includes(q) ||
          entry.chapterTitle.toLowerCase().includes(q)
        )
      })
      .slice(0, 14)
  }, [allEntries, query])

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open && !dialog.open) {
      setQuery('')
      setActiveIndex(0)
      dialog.showModal()
      window.setTimeout(() => {
        inputRef.current?.focus()
      }, 20)
    } else if (!open && dialog.open) {
      dialog.close()
    }
  }, [open])

  useEffect(() => {
    setActiveIndex(0)
  }, [query])

  const isPointOutside = (clientX: number, clientY: number, dialog: HTMLDialogElement) => {
    const rect = dialog.getBoundingClientRect()
    return clientX < rect.left || clientX > rect.right || clientY < rect.top || clientY > rect.bottom
  }

  const pickEntry = (entry: SearchEntry) => {
    onSelectResult(entry.chapterId, entry.sectionId)
    onClose()
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="search-dialog-title"
      style={{ zIndex: Z_INDEX.dialog }}
      {...({ closedby: 'any' } as Record<string, string>)}
      onClose={onClose}
      onPointerDown={(e) => {
        const dialog = dialogRef.current
        if (dialog) {
          pressedOutsideRef.current = isPointOutside(e.clientX, e.clientY, dialog)
        }
      }}
      onPointerUp={(e) => {
        const dialog = dialogRef.current
        if (dialog && pressedOutsideRef.current && isPointOutside(e.clientX, e.clientY, dialog)) {
          onClose()
        }
        pressedOutsideRef.current = false
      }}
      className="mx-auto mt-[10vh] w-[min(92vw,640px)] rounded-lg p-0 shadow-2xl overflow-hidden"
    >
      <div className="flex items-center gap-3 px-4 py-3 border-b border-[var(--border-subtle)] bg-[var(--surface-elevated)]">
        <MagnifyingGlassIcon size={18} className="text-[var(--ink-muted)] shrink-0" />
        <h2 id="search-dialog-title" className="sr-only">
          搜索 HqHelper 帮助文档
        </h2>
        <input
          ref={inputRef}
          type="search"
          autoFocus
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown') {
              e.preventDefault()
              setActiveIndex((prev) => (results.length ? (prev + 1) % results.length : 0))
            } else if (e.key === 'ArrowUp') {
              e.preventDefault()
              setActiveIndex((prev) => (results.length ? (prev - 1 + results.length) % results.length : 0))
            } else if (e.key === 'Enter' && results[activeIndex]) {
              e.preventDefault()
              pickEntry(results[activeIndex])
            }
          }}
          placeholder="搜索功能、快捷键或问题（例如：采集时钟、CAC、Bark、紫票）"
          className="flex-1 bg-transparent border-0 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none"
        />
        <button
          type="button"
          onClick={onClose}
          aria-label="关闭搜索"
          className="p-1 rounded text-[var(--ink-muted)] hover:text-[var(--ink-primary)] hover:bg-[var(--surface-subtle)] cursor-pointer"
        >
          <XIcon size={16} />
        </button>
      </div>

      <div className="max-h-[60dvh] overflow-y-auto p-2 bg-[var(--surface-canvas)]">
        {results.length === 0 ? (
          <div className="py-10 px-4 text-center">
            <div className="text-sm font-semibold text-[var(--ink-primary)] mb-1">
              没有找到与“{query}”匹配的手册内容
            </div>
            <div className="text-xs text-[var(--ink-muted)]">
              试着换个简短的关键词，例如：工作流、HQ、闹钟宏、物价、库存、云同步
            </div>
          </div>
        ) : (
          <ul className="m-0 p-0 list-none flex flex-col gap-1">
            {results.map((entry, idx) => {
              const isSelected = idx === activeIndex
              return (
                <li key={entry.id}>
                  <button
                    type="button"
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={() => pickEntry(entry)}
                    className={`w-full text-left px-3 py-2.5 rounded-md flex items-center justify-between gap-3 cursor-pointer transition-colors ${
                      isSelected ? 'bg-[var(--accent-soft)]' : 'hover:bg-[var(--surface-subtle)]'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className="text-[11px] px-1.5 py-0.5 rounded bg-[var(--surface-subtle)] text-[var(--ink-secondary)] font-medium shrink-0">
                          {KIND_LABELS[entry.kind]}
                        </span>
                        <span className="text-sm font-semibold text-[var(--ink-primary)] truncate">
                          {entry.title}
                        </span>
                      </div>
                      <div className="text-xs text-[var(--ink-secondary)] truncate">
                        {entry.chapterTitle}
                        {entry.sectionTitle ? ` · ${entry.sectionTitle}` : ''} · {entry.snippet}
                      </div>
                    </div>
                    <ArrowRightIcon
                      size={15}
                      className={`shrink-0 ${isSelected ? 'text-[var(--accent)]' : 'text-[var(--ink-muted)]'}`}
                    />
                  </button>
                </li>
              )
            })}
          </ul>
        )}
      </div>

      <div className="px-4 py-2 border-t border-[var(--border-subtle)] bg-[var(--surface-frame)] flex items-center justify-between text-[11px] text-[var(--ink-muted)]">
        <span>使用上下方向键选择，回车跳转</span>
        <span>按 Esc 关闭</span>
      </div>
    </dialog>
  )
}
