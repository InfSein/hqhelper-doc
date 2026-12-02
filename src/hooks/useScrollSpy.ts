import { useEffect, useState } from 'react'

// 右侧目录监听：优先使用现代 CSS scroll-target-group，在不支持的浏览器降级使用 IntersectionObserver
export function useScrollSpy(sectionIds: string[], activeChapterId: string) {
  const [activeSectionId, setActiveSectionId] = useState<string>(sectionIds[0] ?? '')

  useEffect(() => {
    setActiveSectionId(sectionIds[0] ?? '')
  }, [activeChapterId, sectionIds])

  useEffect(() => {
    if (!sectionIds.length) return

    const supportsScrollTargetGroup =
      typeof CSS !== 'undefined' &&
      typeof CSS.supports === 'function' &&
      CSS.supports('scroll-target-group: auto')

    if (supportsScrollTargetGroup) {
      const syncAriaCurrent = () => {
        const currentLink = document.querySelector('.toc-nav a:target-current')
        const href = currentLink?.getAttribute('href')
        if (href && href.startsWith('#')) {
          const targetId = href.split('#').pop()
          if (targetId && sectionIds.includes(targetId)) {
            setActiveSectionId(targetId)
          }
        }
      }

      syncAriaCurrent()
      document.addEventListener('scrollend', syncAriaCurrent)
      return () => {
        document.removeEventListener('scrollend', syncAriaCurrent)
      }
    }

    // 不支持 scroll-target-group 时使用 IntersectionObserver 降级，避免监听 window scroll
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute('id')
            if (id) {
              setActiveSectionId(id)
            }
          }
        }
      },
      {
        rootMargin: '-20% 0px -65% 0px',
        threshold: 0,
      },
    )

    sectionIds.forEach((id) => {
      const el = document.getElementById(id)
      if (el) observer.observe(el)
    })

    return () => {
      observer.disconnect()
    }
  }, [sectionIds, activeChapterId])

  return { activeSectionId, setActiveSectionId }
}
