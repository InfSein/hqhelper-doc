import { isValidElement, useState, type ReactNode } from 'react'
import Markdown, { type Components } from 'react-markdown'
import remarkGfm from 'remark-gfm'
import rehypeRaw from 'rehype-raw'
import { CheckIcon, CopyIcon, InfoIcon, LightbulbIcon, WarningIcon } from '@phosphor-icons/react'
import { createHeadingSlugger } from '@/utils/markdown'

interface MarkdownRendererProps {
  content: string
}

// 递归提取 React 子节点的纯文本，用于生成与目录一致的标题 ID 或提取代码块内容
function extractText(node: ReactNode): string {
  if (typeof node === 'string' || typeof node === 'number') {
    return String(node)
  }
  if (Array.isArray(node)) {
    return node.map(extractText).join('')
  }
  if (isValidElement<{ children?: ReactNode }>(node)) {
    return extractText(node.props.children)
  }
  return ''
}

function CodeBlock({ code, language }: { code: string; language?: string }) {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      setCopied(false)
    }
  }

  return (
    <div className="my-4 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-elevated)] overflow-hidden">
      <div className="px-4 py-2 border-b border-[var(--border-subtle)] bg-[var(--surface-frame)] flex items-center justify-between gap-2">
        <span className="text-xs font-semibold text-[var(--ink-secondary)]">
          {language ? language.toUpperCase() : '宏 / 文本示例'}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded text-xs font-medium border border-[var(--border-subtle)] bg-[var(--surface-elevated)] hover:border-[var(--border-strong)] text-[var(--ink-primary)] cursor-pointer"
        >
          {copied ? <CheckIcon size={13} className="text-[var(--accent)]" /> : <CopyIcon size={13} />}
          <span>{copied ? '已复制' : '一键复制'}</span>
        </button>
      </div>
      <pre className="m-0 p-4 text-xs font-mono-tabular text-[var(--ink-primary)] overflow-x-auto leading-relaxed">
        {code}
      </pre>
    </div>
  )
}

type CalloutKind = 'NOTE' | 'TIP' | 'WARNING' | 'IMPORTANT'

const CALLOUT_STYLES: Record<
  CalloutKind,
  { bg: string; border: string; ink: string; label: string; Icon: typeof InfoIcon }
> = {
  NOTE: {
    bg: 'bg-[var(--callout-info-bg)]',
    border: 'border-[var(--callout-info-border)]',
    ink: 'text-[var(--callout-info-ink)]',
    label: '补充说明',
    Icon: InfoIcon,
  },
  TIP: {
    bg: 'bg-[var(--callout-tip-bg)]',
    border: 'border-[var(--callout-tip-border)]',
    ink: 'text-[var(--callout-tip-ink)]',
    label: '实用技巧',
    Icon: LightbulbIcon,
  },
  WARNING: {
    bg: 'bg-[var(--callout-warn-bg)]',
    border: 'border-[var(--callout-warn-border)]',
    ink: 'text-[var(--callout-warn-ink)]',
    label: '注意事项',
    Icon: WarningIcon,
  },
  IMPORTANT: {
    bg: 'bg-[var(--callout-warn-bg)]',
    border: 'border-[var(--callout-warn-border)]',
    ink: 'text-[var(--callout-warn-ink)]',
    label: '重点提示',
    Icon: WarningIcon,
  },
}

function renderCalloutOrQuote(children: ReactNode) {
  const childArray = Array.isArray(children) ? children : [children]
  const firstNonEmpty = childArray.find((c) => typeof c !== 'string' || c.trim() !== '')
  const firstText = extractText(firstNonEmpty).trim()
  const markerMatch = firstText.match(/^\[!(NOTE|TIP|WARNING|IMPORTANT)\]\s*/i)

  if (!markerMatch) {
    return (
      <blockquote className="my-4 pl-4 border-l-2 border-[var(--border-strong)] text-sm text-[var(--ink-secondary)]">
        {children}
      </blockquote>
    )
  }

  const kind = markerMatch[1].toUpperCase() as CalloutKind
  const style = CALLOUT_STYLES[kind]
  const CalloutIcon = style.Icon

  // 剥离首段中的 [!TIP] 标记文本，保留其余内容与后续列表/段落
  const cleanedChildren = childArray.map((child, idx) => {
    if (child !== firstNonEmpty) return child
    if (isValidElement<{ children?: ReactNode }>(child)) {
      const innerNodes = Array.isArray(child.props.children)
        ? child.props.children
        : [child.props.children]
      const updatedInner = innerNodes.map((inner, innerIdx) => {
        if (innerIdx === 0 && typeof inner === 'string') {
          return inner.replace(/^\[!(NOTE|TIP|WARNING|IMPORTANT)\]\s*/i, '')
        }
        return inner
      })
      const remainingText = updatedInner.map(extractText).join('').trim()
      if (!remainingText) return null
      return (
        <p key={idx} className="m-0 mb-1.5 last:mb-0 text-sm text-[var(--ink-primary)] leading-relaxed">
          {updatedInner}
        </p>
      )
    }
    return child
  })

  return (
    <div className={`my-4 rounded-lg border ${style.border} ${style.bg} p-4`}>
      <div className={`flex items-center gap-2 font-semibold text-sm mb-1.5 ${style.ink}`}>
        <CalloutIcon size={17} weight="duotone" className="shrink-0" />
        <span>{style.label}</span>
      </div>
      <div className="text-sm text-[var(--ink-primary)] leading-relaxed [&>ul]:m-0 [&>ul]:pl-5 [&>ul]:flex [&>ul]:flex-col [&>ul]:gap-1 [&>p]:m-0 [&>p+p]:mt-1.5">
        {cleanedChildren}
      </div>
    </div>
  )
}

export function MarkdownRenderer({ content }: MarkdownRendererProps) {
  const slugger = createHeadingSlugger()

  const components: Components = {
    h2: ({ children }) => {
      const title = extractText(children)
      const id = slugger(title)
      return (
        <h2
          id={id}
          tabIndex={-1}
          className="prose-heading text-xl font-bold text-[var(--ink-primary)] mt-10 mb-4 pt-6 border-t border-[var(--border-subtle)]/70 first:mt-0 first:pt-0 first:border-t-0 scroll-mt-24 focus:outline-none"
        >
          {children}
        </h2>
      )
    },
    h3: ({ children }) => (
      <h3 className="prose-heading text-base font-bold text-[var(--ink-primary)] mt-6 mb-2.5">
        {children}
      </h3>
    ),
    p: ({ children, node }) => {
      // 若段落内仅包含单张图片，则直接输出图板容器，避免 <p> 包裹 <figure> 导致 HTML 嵌套警告
      const hasOnlyImage =
        node?.children?.length === 1 &&
        node.children[0].type === 'element' &&
        node.children[0].tagName === 'img'
      if (hasOnlyImage) {
        return <>{children}</>
      }
      return (
        <p className="prose-body text-[15px] text-[var(--ink-secondary)] leading-[1.75] max-w-[70ch] my-3">
          {children}
        </p>
      )
    },
    ul: ({ children }) => (
      <ul className="my-3 pl-5 list-disc flex flex-col gap-2 text-[15px] text-[var(--ink-secondary)] leading-relaxed max-w-[70ch]">
        {children}
      </ul>
    ),
    ol: ({ children }) => (
      <ol className="my-3 pl-5 list-decimal flex flex-col gap-2 text-[15px] text-[var(--ink-secondary)] leading-relaxed max-w-[70ch]">
        {children}
      </ol>
    ),
    li: ({ children }) => <li className="pl-1 [&>p]:my-1">{children}</li>,
    strong: ({ children }) => (
      <strong className="font-semibold text-[var(--ink-primary)]">{children}</strong>
    ),
    blockquote: ({ children }) => renderCalloutOrQuote(children),
    table: ({ children }) => (
      <div className="my-4 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-elevated)] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">{children}</table>
        </div>
      </div>
    ),
    thead: ({ children }) => (
      <thead className="border-b border-[var(--border-subtle)] bg-[var(--surface-frame)]">
        {children}
      </thead>
    ),
    th: ({ children }) => (
      <th className="px-4 py-2.5 text-xs font-semibold text-[var(--ink-muted)] whitespace-nowrap">
        {children}
      </th>
    ),
    tr: ({ children }) => (
      <tr className="border-b border-[var(--border-subtle)] last:border-b-0 hover:bg-[var(--surface-frame)]/60">
        {children}
      </tr>
    ),
    td: ({ children }) => (
      <td className="px-4 py-3 align-top leading-relaxed text-[var(--ink-secondary)] first:font-semibold first:text-[var(--ink-primary)]">
        {children}
      </td>
    ),
    pre: ({ children }) => {
      if (isValidElement<{ className?: string; children?: ReactNode }>(children)) {
        const className = children.props.className ?? ''
        const langMatch = className.match(/language-(\w+)/)
        const code = extractText(children.props.children).replace(/\n$/, '')
        return <CodeBlock code={code} language={langMatch?.[1]} />
      }
      return <CodeBlock code={extractText(children)} />
    },
    code: ({ children, className }) => {
      // 代码块里的 <code> 交由 pre 处理，这里仅处理行内代码
      if (className) {
        return <code className={className}>{children}</code>
      }
      return (
        <code className="px-1.5 py-0.5 mx-0.5 rounded bg-[var(--surface-subtle)] border border-[var(--border-subtle)] font-mono-tabular text-[13px] text-[var(--ink-primary)]">
          {children}
        </code>
      )
    },
    img: ({ src, alt }) => (
      <figure className="my-5 mx-0 flex flex-col gap-2">
        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-frame)] overflow-hidden">
          <img
            src={src}
            alt={alt ?? ''}
            loading="lazy"
            className="editorial-illustration w-full h-auto block object-cover aspect-video"
          />
        </div>
        {alt && (
          <figcaption className="text-xs text-[var(--ink-muted)] text-center">{alt}</figcaption>
        )}
      </figure>
    ),
    kbd: ({ children }) => (
      <kbd className="inline-block px-1.5 py-0.5 text-xs font-mono-tabular rounded border border-[var(--border-strong)] bg-[var(--surface-frame)] text-[var(--ink-primary)]">
        {children}
      </kbd>
    ),
    details: ({ children }) => <details>{children}</details>,
    summary: ({ children }) => <summary className="text-sm md:text-[15px]">{children}</summary>,
  }

  return (
    <div className="markdown-body">
      <Markdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeRaw]} components={components}>
        {content}
      </Markdown>
    </div>
  )
}
