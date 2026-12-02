import {
  ListIcon,
  MagnifyingGlassIcon,
  MoonIcon,
  SunIcon,
} from '@phosphor-icons/react'
import { Z_INDEX } from '@/constants/zIndex'

interface HeaderProps {
  resolvedScheme: 'light' | 'dark'
  onToggleTheme: () => void
  onGoHome: () => void
  onOpenSearch: () => void
  onOpenMobileMenu: () => void
}

export function Header({
  resolvedScheme,
  onToggleTheme,
  onGoHome,
  onOpenSearch,
  onOpenMobileMenu,
}: HeaderProps) {
  return (
    <header
      style={{ zIndex: Z_INDEX.header }}
      className="sticky top-0 h-15 border-b border-(--border-subtle) bg-(--surface-canvas)/95 backdrop-blur-sm"
    >
      {/* 桌面端采用与下方侧栏（264px）和内容区一致的三段式对齐网格 */}
      <div className="max-w-360 w-full mx-auto h-full grid grid-cols-[auto_1fr_auto] items-center gap-3 px-4 md:px-8 lg:px-0 lg:gap-0 lg:grid-cols-[264px_1fr_264px]">
        {/* 左区：与 Sidebar (w-[264px] px-4) 完全左对齐 */}
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="打开帮助文档目录"
            className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-md border border-(--border-subtle) bg-(--surface-elevated) text-(--ink-primary) cursor-pointer shrink-0"
          >
            <ListIcon size={18} weight="bold" />
          </button>

          <a
            href="#/"
            onClick={(e) => {
              e.preventDefault()
              onGoHome()
            }}
            className="flex items-center gap-2.5 px-1 text-(--ink-primary) no-underline shrink-0"
          >
            <img
              src="./assets/logo/logo_256.png"
              alt="HqHelper 标志"
              className="w-7 h-7 rounded"
            />
            <span className="font-bold text-base tracking-tight whitespace-nowrap">
              HqHelper 帮助文档
            </span>
          </a>
        </div>

        {/* 中区：搜索框居于标题栏中部 */}
        <div className="flex items-center justify-center lg:px-10 min-w-0">
          <button
            type="button"
            onClick={onOpenSearch}
            className="w-full max-w-110 inline-flex items-center justify-between gap-2 px-3 py-1.5 rounded-md border border-(--border-subtle) bg-(--surface-elevated) hover:border-(--border-strong) text-sm text-(--ink-secondary) hover:text-(--ink-primary) cursor-pointer transition-colors"
          >
            <span className="inline-flex items-center gap-2 min-w-0">
              <MagnifyingGlassIcon size={15} className="shrink-0" />
              <span className="truncate">搜索帮助文档内容</span>
            </span>
            <kbd className="hidden sm:inline-block shrink-0 px-1.5 py-0.5 text-[11px] font-mono-tabular rounded border border-(--border-subtle) bg-(--surface-subtle) text-(--ink-muted)">
              Ctrl K
            </kbd>
          </button>
        </div>

        {/* 右区：主题切换与右侧内容区域对齐 */}
        <div className="flex items-center justify-end px-4 md:px-8 lg:px-10 shrink-0">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={resolvedScheme === 'dark' ? '切换为浅色主题' : '切换为深色主题'}
            title={resolvedScheme === 'dark' ? '切换为浅色主题' : '切换为深色主题'}
            className="inline-flex items-center justify-center w-9 h-9 rounded-md border border-(--border-subtle) bg-(--surface-elevated) hover:border-(--border-strong) text-(--ink-primary) cursor-pointer transition-colors"
          >
            {resolvedScheme === 'dark' ? (
              <SunIcon size={18} weight="duotone" />
            ) : (
              <MoonIcon size={18} weight="duotone" />
            )}
          </button>
        </div>
      </div>
    </header>
  )
}
