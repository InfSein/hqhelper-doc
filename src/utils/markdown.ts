import type { NavGroupId, TocHeading } from '@/types/manual'

export interface ChapterFrontmatter {
  id: string
  groupId: NavGroupId
  order: number
  title: string
  shortTitle: string
  summary: string
  readingMinutes: number
}

// 解析 Markdown 文件顶部的 YAML Frontmatter，兼容 LF 与 CRLF 换行
export function parseFrontmatter(raw: string): {
  meta: Partial<ChapterFrontmatter>
  content: string
} {
  const normalized = raw.replace(/\r\n/g, '\n')
  const match = normalized.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/)
  if (!match) {
    return { meta: {}, content: normalized.trim() }
  }

  const [, yamlBlock, body] = match
  const meta: Record<string, string | number> = {}

  for (const line of yamlBlock.split('\n')) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('#')) continue
    const colonIdx = trimmed.indexOf(':')
    if (colonIdx <= 0) continue

    const key = trimmed.slice(0, colonIdx).trim()
    let value = trimmed.slice(colonIdx + 1).trim()
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1)
    }

    if (key === 'order' || key === 'readingMinutes') {
      const parsed = Number(value)
      if (!Number.isNaN(parsed)) {
        meta[key] = parsed
      }
    } else {
      meta[key] = value
    }
  }

  return {
    meta: {
      id: typeof meta.id === 'string' ? meta.id : undefined,
      groupId: isValidGroup(meta.group) ? meta.group : 'start',
      order: typeof meta.order === 'number' ? meta.order : 999,
      title: typeof meta.title === 'string' ? meta.title : undefined,
      shortTitle: typeof meta.shortTitle === 'string' ? meta.shortTitle : undefined,
      summary: typeof meta.summary === 'string' ? meta.summary : '',
      readingMinutes: typeof meta.readingMinutes === 'number' ? meta.readingMinutes : 3,
    },
    content: body.trim(),
  }
}

function isValidGroup(val: unknown): val is NavGroupId {
  return val === 'start' || val === 'core' || val === 'tools' || val === 'advanced'
}

// 为中英文二级标题生成确定性锚点 ID，同名标题自动追加后缀避免冲突
export function createHeadingSlugger() {
  const counts = new Map<string, number>()

  return (rawTitle: string): string => {
    const base = rawTitle
      .trim()
      .toLowerCase()
      .replace(/[`*_~[\]()<>]/g, '')
      .replace(/[\s/\\:：·、，。！？（）“”"'‘’]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'section'

    const seen = counts.get(base) ?? 0
    counts.set(base, seen + 1)
    return seen === 0 ? base : `${base}-${seen + 1}`
  }
}

// 从 Markdown 正文提取全部 ## 二级标题并计算对应的正文摘要（自动跳过代码块）
export function extractSectionsForIndex(markdown: string): {
  headings: TocHeading[]
  snippets: Record<string, string>
} {
  const slugger = createHeadingSlugger()
  const lines = markdown.replace(/\r\n/g, '\n').split('\n')
  const headings: TocHeading[] = []
  const snippets: Record<string, string> = {}

  let inFence = false
  let currentId = ''
  const buffer: Record<string, string[]> = {}

  for (const line of lines) {
    if (line.trim().startsWith('```')) {
      inFence = !inFence
      continue
    }
    if (inFence) continue

    const h2Match = line.match(/^##\s+(.+)$/)
    if (h2Match) {
      const title = stripMarkdown(h2Match[1])
      currentId = slugger(title)
      headings.push({ id: currentId, title })
      buffer[currentId] = []
      continue
    }

    if (currentId && line.trim() && !line.trim().startsWith('#')) {
      buffer[currentId].push(stripMarkdown(line))
    }
  }

  for (const h of headings) {
    const joined = (buffer[h.id] ?? []).join(' ').trim()
    snippets[h.id] = joined.slice(0, 140)
  }

  return { headings, snippets }
}

// 提取常见问题文档里的 <details><summary> 问答对以加入全局搜索
export function extractFaqEntries(markdown: string): { question: string; answer: string }[] {
  const results: { question: string; answer: string }[] = []
  const regex = /<details>\s*<summary>([\s\S]*?)<\/summary>([\s\S]*?)<\/details>/gi
  let match: RegExpExecArray | null

  while ((match = regex.exec(markdown)) !== null) {
    const question = stripMarkdown(match[1])
    const answer = stripMarkdown(match[2].replace(/<\/?div[^>]*>/gi, ' '))
    if (question) {
      results.push({ question, answer })
    }
  }
  return results
}

export function stripMarkdown(text: string): string {
  return text
    .replace(/!\[([^\]]*)\]\([^)]+\)/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/<[^>]+>/g, ' ')
    .replace(/[`*_~>#|]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}
