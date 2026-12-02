import { useEffect, useRef } from 'react'
import { XIcon } from '@phosphor-icons/react'
import { NAV_GROUPS } from '@/data/manual'
import { Z_INDEX } from '@/constants/zIndex'

interface SidebarContentProps {
  activeChapterId: string | null
  onSelectChapter: (chapterId: string) => void
  onSelectOverview: () => void
}

function SidebarContent({
  activeChapterId,
  onSelectChapter,
  onSelectOverview,
}: SidebarContentProps) {
  return (
    <div className="flex flex-col gap-5">
      <button
        type="button"
        onClick={onSelectOverview}
        className={`w-full text-left px-3 py-2 rounded-md text-sm font-medium transition-colors cursor-pointer ${
          activeChapterId === null
            ? 'bg-[var(--accent-soft)] text-[var(--accent)] font-semibold'
            : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--surface-subtle)]'
        }`}
      >
        文档首页与场景选型
      </button>

      <nav aria-label="章节导航" className="flex flex-col gap-5">
        {NAV_GROUPS.map((group) => (
          <div key={group.id} className="flex flex-col gap-1">
            <div className="px-3 text-xs font-semibold text-[var(--ink-muted)] mb-1">
              {group.label}
            </div>
            {group.chapters.map((chapter) => {
              const isActive = activeChapterId === chapter.id
              return (
                <button
                  key={chapter.id}
                  type="button"
                  onClick={() => onSelectChapter(chapter.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`w-full text-left px-3 py-2 rounded-md text-sm transition-colors cursor-pointer truncate ${
                    isActive
                      ? 'bg-[var(--accent-soft)] text-[var(--accent)] font-semibold'
                      : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--surface-subtle)]'
                  }`}
                >
                  {chapter.shortTitle}
                </button>
              )
            })}
          </div>
        ))}
      </nav>
    </div>
  )
}

interface SidebarProps extends SidebarContentProps {
  mobileOpen: boolean
  onCloseMobile: () => void
}

export function Sidebar({
  mobileOpen,
  onCloseMobile,
  ...contentProps
}: SidebarProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const pressedOutsideRef = useRef(false)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (mobileOpen && !dialog.open) {
      dialog.showModal()
    } else if (!mobileOpen && dialog.open) {
      dialog.close()
    }
  }, [mobileOpen])

  const isPointOutside = (clientX: number, clientY: number, dialog: HTMLDialogElement) => {
    const rect = dialog.getBoundingClientRect()
    return clientX < rect.left || clientX > rect.right || clientY < rect.top || clientY > rect.bottom
  }

  return (
    <>
      {/* 桌面端固定左侧栏，内边距与顶栏左列严格对齐 */}
      <aside className="hidden lg:block w-[264px] shrink-0 border-r border-[var(--border-subtle)] bg-[var(--surface-frame)]">
        <div className="sticky top-[60px] max-h-[calc(100dvh-60px)] overflow-y-auto px-4 py-6">
          <SidebarContent {...contentProps} />
        </div>
      </aside>

      {/* 移动端原生 <dialog> 抽屉，支持 Esc、回退与点击遮罩关闭 */}
      <dialog
        ref={dialogRef}
        aria-labelledby="mobile-nav-title"
        style={{ zIndex: Z_INDEX.drawer }}
        {...({ closedby: 'any' } as Record<string, string>)}
        onClose={onCloseMobile}
        onPointerDown={(e) => {
          const dialog = dialogRef.current
          if (dialog) {
            pressedOutsideRef.current = isPointOutside(e.clientX, e.clientY, dialog)
          }
        }}
        onPointerUp={(e) => {
          const dialog = dialogRef.current
          if (dialog && pressedOutsideRef.current && isPointOutside(e.clientX, e.clientY, dialog)) {
            onCloseMobile()
          }
          pressedOutsideRef.current = false
        }}
        className="m-0 h-dvh max-h-dvh w-[min(84vw,300px)] rounded-none border-r border-[var(--border-strong)] bg-[var(--surface-frame)] p-4 shadow-xl"
      >
        <div className="flex items-center justify-between pb-3 mb-4 border-b border-[var(--border-subtle)]">
          <h2 id="mobile-nav-title" className="text-sm font-bold text-[var(--ink-primary)] m-0">
            帮助文档目录
          </h2>
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="关闭目录"
            className="p-1.5 rounded-md text-[var(--ink-secondary)] hover:bg-[var(--surface-subtle)] cursor-pointer"
          >
            <XIcon size={18} />
          </button>
        </div>

        <SidebarContent
          {...contentProps}
          onSelectChapter={(id) => {
            contentProps.onSelectChapter(id)
            onCloseMobile()
          }}
          onSelectOverview={() => {
            contentProps.onSelectOverview()
            onCloseMobile()
          }}
        />
      </dialog>
    </>
  )
}
