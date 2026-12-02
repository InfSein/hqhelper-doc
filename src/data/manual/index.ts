import type { ManualChapter, NavGroup, NavGroupId, SearchEntry } from '@/types/manual'
import { extractFaqEntries, extractSectionsForIndex, parseFrontmatter } from '@/utils/markdown'

// 自动加载 src/docs/*.md（排除说明文件 README.md），后续增删章节无需修改代码
const rawDocs = import.meta.glob('../../docs/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>

const GROUP_LABELS: { id: NavGroupId; label: string }[] = [
  { id: 'start', label: '快速上手' },
  { id: 'core', label: '核心计算工作台' },
  { id: 'tools', label: '专项实用工具' },
  { id: 'advanced', label: '进阶联动与支持' },
]

const parsedChapters: ManualChapter[] = []
const sectionSnippetsByChapter: Record<string, Record<string, string>> = {}

for (const [filePath, raw] of Object.entries(rawDocs)) {
  const fileName = filePath.split('/').pop() ?? ''
  if (!fileName || fileName.toLowerCase() === 'readme.md') continue

  const fallbackId = fileName.replace(/^\d+-/, '').replace(/\.md$/i, '')
  const { meta, content } = parseFrontmatter(raw)
  const id = meta.id ?? fallbackId
  const { headings, snippets } = extractSectionsForIndex(content)
  sectionSnippetsByChapter[id] = snippets

  parsedChapters.push({
    id,
    groupId: meta.groupId ?? 'start',
    order: meta.order ?? 999,
    title: meta.title ?? fallbackId,
    shortTitle: meta.shortTitle ?? meta.title ?? fallbackId,
    summary: meta.summary ?? '',
    readingMinutes: meta.readingMinutes ?? 3,
    content,
    headings,
  })
}

export const MANUAL_CHAPTERS: ManualChapter[] = parsedChapters.sort((a, b) => a.order - b.order)

export const NAV_GROUPS: NavGroup[] = GROUP_LABELS.map((group) => ({
  id: group.id,
  label: group.label,
  chapters: MANUAL_CHAPTERS.filter((chapter) => chapter.groupId === group.id),
})).filter((group) => group.chapters.length > 0)

export const CHAPTER_MAP: Record<string, ManualChapter> = Object.fromEntries(
  MANUAL_CHAPTERS.map((chapter) => [chapter.id, chapter]),
)

// 自动从全部 Markdown 章节、二级标题与 FAQ 折叠项构建全局搜索索引
export function buildSearchIndex(): SearchEntry[] {
  const entries: SearchEntry[] = []

  for (const chapter of MANUAL_CHAPTERS) {
    entries.push({
      id: `chapter:${chapter.id}`,
      chapterId: chapter.id,
      chapterTitle: chapter.title,
      title: chapter.title,
      snippet: chapter.summary,
      kind: 'chapter',
    })

    const snippets = sectionSnippetsByChapter[chapter.id] ?? {}
    for (const heading of chapter.headings) {
      entries.push({
        id: `section:${chapter.id}:${heading.id}`,
        chapterId: chapter.id,
        chapterTitle: chapter.title,
        sectionId: heading.id,
        sectionTitle: heading.title,
        title: heading.title,
        snippet: snippets[heading.id] || chapter.summary,
        kind: 'section',
      })
    }

    const faqs = extractFaqEntries(chapter.content)
    const fallbackSectionId = chapter.headings[0]?.id
    faqs.forEach((faq, idx) => {
      entries.push({
        id: `faq:${chapter.id}:${idx}`,
        chapterId: chapter.id,
        chapterTitle: chapter.title,
        sectionId: fallbackSectionId,
        sectionTitle: chapter.headings[0]?.title,
        title: faq.question,
        snippet: faq.answer,
        kind: 'faq',
      })
    })
  }

  return entries
}
