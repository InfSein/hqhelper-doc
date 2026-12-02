// 帮助文档结构化元数据与目录类型定义（正文内容来源于 src/docs/*.md）

export type NavGroupId = 'start' | 'core' | 'tools' | 'advanced'

export interface TocHeading {
  id: string
  title: string
}

export interface ManualChapter {
  id: string
  groupId: NavGroupId
  order: number
  title: string
  shortTitle: string
  summary: string
  readingMinutes: number
  content: string
  headings: TocHeading[]
}

export interface NavGroup {
  id: NavGroupId
  label: string
  chapters: ManualChapter[]
}

export interface SearchEntry {
  id: string
  chapterId: string
  chapterTitle: string
  sectionId?: string
  sectionTitle?: string
  title: string
  snippet: string
  kind: 'chapter' | 'section' | 'faq'
}
