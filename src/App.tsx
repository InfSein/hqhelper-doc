import { useCallback, useEffect, useState } from 'react'
import { CHAPTER_MAP } from '@/data/manual'
import { useTheme } from '@/hooks/useTheme'
import { Header } from '@/components/layout/Header'
import { Sidebar } from '@/components/layout/Sidebar'
import { SearchDialog } from '@/components/layout/SearchDialog'
import { OverviewPage } from '@/components/content/OverviewPage'
import { ChapterView } from '@/components/content/ChapterView'

interface RouteState {
  chapterId: string | null
  sectionId?: string
}

function parseHashRoute(): RouteState {
  const raw = window.location.hash.replace(/^#/, '')
  if (!raw || raw === '/') {
    return { chapterId: null }
  }
  const match = raw.match(/^\/guide\/([^#]+)(?:#(.+))?$/)
  if (match) {
    const [, cid, sid] = match
    if (CHAPTER_MAP[cid]) {
      return {
        chapterId: cid,
        sectionId: sid ? decodeURIComponent(sid) : undefined,
      }
    }
  }
  return { chapterId: null }
}

export function App() {
  const { resolvedScheme, toggleScheme } = useTheme()

  const [route, setRoute] = useState<RouteState>(() => parseHashRoute())
  const [searchOpen, setSearchOpen] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  useEffect(() => {
    const onHashChange = () => {
      setRoute(parseHashRoute())
    }
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  // 全局 Ctrl+K / Cmd+K 唤醒搜索面板
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setSearchOpen((prev) => !prev)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  // 路由切换后自动滚动到顶部或目标小节
  useEffect(() => {
    if (route.sectionId) {
      window.setTimeout(() => {
        const el = document.getElementById(route.sectionId!)
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' })
          el.focus({ preventScroll: true })
        }
      }, 60)
    } else {
      window.scrollTo({ top: 0 })
    }
  }, [route.chapterId, route.sectionId])

  const navigateTo = useCallback((chapterId: string | null, sectionId?: string) => {
    if (!chapterId) {
      window.location.hash = '#/'
      setRoute({ chapterId: null })
      return
    }
    const targetHash = sectionId
      ? `#/guide/${chapterId}#${encodeURIComponent(sectionId)}`
      : `#/guide/${chapterId}`
    window.location.hash = targetHash
    setRoute({ chapterId, sectionId })
  }, [])

  const activeChapter = route.chapterId ? CHAPTER_MAP[route.chapterId] : null

  return (
    <div className="min-h-[100dvh] flex flex-col bg-[var(--surface-canvas)] text-[var(--ink-primary)]">
      <Header
        resolvedScheme={resolvedScheme}
        onToggleTheme={toggleScheme}
        onGoHome={() => navigateTo(null)}
        onOpenSearch={() => setSearchOpen(true)}
        onOpenMobileMenu={() => setMobileMenuOpen(true)}
      />

      <div className="flex-1 flex max-w-[1440px] w-full mx-auto">
        <Sidebar
          activeChapterId={route.chapterId}
          onSelectChapter={(id) => navigateTo(id)}
          onSelectOverview={() => navigateTo(null)}
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
        />

        <main className="flex-1 min-w-0 flex">
          {activeChapter ? (
            <ChapterView
              chapter={activeChapter}
              onNavigate={(cid, sid) => navigateTo(cid, sid)}
            />
          ) : (
            <OverviewPage onStartReading={(cid, sid) => navigateTo(cid, sid)} />
          )}
        </main>
      </div>

      <SearchDialog
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        onSelectResult={(cid, sid) => navigateTo(cid, sid)}
      />
    </div>
  )
}

export default App
