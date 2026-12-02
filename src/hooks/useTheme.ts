import { useEffect, useState } from 'react'

const STORAGE_KEY = 'hqhelper-doc-color-scheme'

export type ColorSchemePreference = 'light' | 'dark' | 'system'

function getSystemScheme(): 'light' | 'dark' {
  if (typeof window === 'undefined' || !window.matchMedia) return 'light'
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

function readStoredScheme(): 'light' | 'dark' | null {
  try {
    const val = localStorage.getItem(STORAGE_KEY)
    return val === 'light' || val === 'dark' ? val : null
  } catch {
    return null
  }
}

function applySchemeToDom(stored: 'light' | 'dark' | null, resolved: 'light' | 'dark') {
  const meta = document.querySelector('meta[name="color-scheme"]')
  if (meta) {
    meta.setAttribute('content', stored ?? 'light dark')
  }
  if (stored) {
    document.documentElement.dataset.theme = stored
  } else {
    delete document.documentElement.dataset.theme
  }
  // 兼容不支持 light-dark() 的降级选择器
  if (!CSS.supports('color', 'light-dark(#fff, #000)')) {
    document.documentElement.dataset.theme = resolved
  }
}

// 严格遵循 dark-mode-toggle 两态舒适切换：系统默认 <-> 显式反向覆盖
export function useTheme() {
  const [storedScheme, setStoredScheme] = useState<'light' | 'dark' | null>(() => readStoredScheme())
  const [systemScheme, setSystemScheme] = useState<'light' | 'dark'>(() => getSystemScheme())

  const resolvedScheme: 'light' | 'dark' = storedScheme ?? systemScheme

  useEffect(() => {
    applySchemeToDom(storedScheme, resolvedScheme)
  }, [storedScheme, resolvedScheme])

  // 监听操作系统配色变化（绝不清除用户持久化选择）
  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)')
    const onSystemChange = (event: MediaQueryListEvent) => {
      setSystemScheme(event.matches ? 'dark' : 'light')
    }
    media.addEventListener('change', onSystemChange)

    const onStorageChange = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY) {
        setStoredScheme(event.newValue === 'light' || event.newValue === 'dark' ? event.newValue : null)
      }
    }
    window.addEventListener('storage', onStorageChange)

    return () => {
      media.removeEventListener('change', onSystemChange)
      window.removeEventListener('storage', onStorageChange)
    }
  }, [])

  const toggleScheme = () => {
    const target = resolvedScheme === 'dark' ? 'light' : 'dark'
    try {
      if (target === systemScheme) {
        localStorage.removeItem(STORAGE_KEY)
        setStoredScheme(null)
      } else {
        localStorage.setItem(STORAGE_KEY, target)
        setStoredScheme(target)
      }
    } catch {
      setStoredScheme(target === systemScheme ? null : target)
    }
  }

  return {
    resolvedScheme,
    isSystemDefault: storedScheme === null,
    toggleScheme,
  }
}
