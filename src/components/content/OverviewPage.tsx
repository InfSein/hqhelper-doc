import { useEffect, useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { ArrowRightIcon, BookOpenTextIcon } from '@phosphor-icons/react'
import { MANUAL_CHAPTERS } from '@/data/manual'
import { HomepageAdvisor } from '@/components/sandboxes/HomepageAdvisor'

interface OverviewPageProps {
  onStartReading: (chapterId: string, sectionId?: string) => void
}

const EORZEA_TIME_CONSTANT = 3600 / 175

function formatLiveEt(): string {
  const etSeconds = Math.floor((Date.now() / 1000) * EORZEA_TIME_CONSTANT)
  const mins = Math.floor(etSeconds / 60)
  const h = Math.floor(mins / 60) % 24
  const m = mins % 60
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
}

export function OverviewPage({ onStartReading }: OverviewPageProps) {
  const shouldReduceMotion = useReducedMotion()
  const [liveEt, setLiveEt] = useState<string>(() => formatLiveEt())

  useEffect(() => {
    const timer = window.setInterval(() => setLiveEt(formatLiveEt()), 1000)
    return () => window.clearInterval(timer)
  }, [])

  return (
    <div className="flex-1 min-w-0 px-4 md:px-8 lg:px-10 py-8 md:py-10">
      <div className="max-w-[1040px] mx-auto flex flex-col gap-14">
        {/* 首屏 Hero：左文右图非对称排版，4 个核心元素以内，首屏完整可见 */}
        <motion.section
          initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center pt-2 md:pt-4"
        >
          <div className="lg:col-span-6 flex flex-col gap-4">
            <h1 className="prose-heading text-3xl md:text-4xl font-bold tracking-tight text-[var(--ink-primary)] leading-[1.18] m-0">
              从零上手 HqHelper，轻松搞定生产与采集
            </h1>
            <p className="prose-body text-base text-[var(--ink-secondary)] leading-relaxed m-0 max-w-[46ch]">
              专为《最终幻想XIV》玩家编写的帮助文档，带你快速掌握配方拆解、HQ 配装、采集时钟与利润核算。
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => onStartReading('overview')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md text-sm font-semibold bg-[var(--accent)] text-[var(--accent-ink)] hover:bg-[var(--accent-hover)] transition-transform active:scale-[0.98] cursor-pointer whitespace-nowrap"
              >
                <BookOpenTextIcon size={17} weight="bold" />
                <span>开始阅读</span>
              </button>
              <button
                type="button"
                onClick={() => onStartReading('settings-shortcuts')}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md text-sm font-semibold border border-[var(--border-strong)] bg-[var(--surface-elevated)] hover:bg-[var(--surface-subtle)] text-[var(--ink-primary)] transition-transform active:scale-[0.98] cursor-pointer whitespace-nowrap"
              >
                <span>设置与快捷键</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-frame)] overflow-hidden">
              <img
                src="./illustrations/hero-workspace.jpg"
                alt="HqHelper 生产规划工作台结构插图"
                className="editorial-illustration w-full h-auto block object-cover aspect-video"
              />
            </div>
          </div>
        </motion.section>

        {/* 情景选型器 */}
        <section className="flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <h2 className="prose-heading text-xl md:text-2xl font-bold text-[var(--ink-primary)] m-0">
              先挑一件你现在想做的事
            </h2>
            <p className="text-sm text-[var(--ink-secondary)] m-0">
              点选常见游玩目标，直接看推荐使用的页面和三步路线。
            </p>
          </div>
          <HomepageAdvisor onNavigate={onStartReading} />
        </section>

        {/* 5 格非对称 Bento 核心特色区 */}
        <section className="flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <h2 className="prose-heading text-xl md:text-2xl font-bold text-[var(--ink-primary)] m-0">
              为什么越来越多工匠依赖 HqHelper
            </h2>
            <p className="text-sm text-[var(--ink-secondary)] m-0">
              免插件开箱即用，把算料、查坐标、看物价和打宏串联在同一套流畅工作流里。
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
            <div className="md:col-span-4 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-elevated)] p-5 flex flex-col justify-between gap-4">
              <div>
                <h3 className="text-base font-bold text-[var(--ink-primary)] m-0 mb-1.5">
                  全游戏制作笔记 + 树状材料拆解
                </h3>
                <p className="text-sm text-[var(--ink-secondary)] m-0 leading-relaxed">
                  收录全生产职业常规、秘籍与家具/职业任务配方，报表填好库存后自动生成带最短路线图的推荐流程。
                </p>
              </div>
              <div className="rounded-md border border-[var(--border-subtle)] bg-[var(--surface-frame)] overflow-hidden">
                <img
                  src="./illustrations/workflow-pipeline.jpg"
                  alt="制作笔记到推荐流程三阶段示意图"
                  loading="lazy"
                  className="editorial-illustration w-full h-44 object-cover block"
                />
              </div>
            </div>

            <div className="md:col-span-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--accent-soft)] p-5 flex flex-col justify-between gap-4">
              <div>
                <div className="text-xs font-semibold text-[var(--accent)] mb-1">实时艾欧泽亚时钟</div>
                <div className="font-mono-tabular text-3xl font-bold text-[var(--ink-primary)] mb-2">
                  ET {liveEt}
                </div>
                <p className="text-sm text-[var(--ink-secondary)] m-0 leading-relaxed">
                  限时矿点草点到点支持系统弹窗、自定义提示音、Bark 手机推送与游戏闹钟宏导出。
                </p>
              </div>
              <div className="flex items-center gap-2 pt-2">
                <img src="./assets/jobs/miner.png" alt="采矿工" className="w-7 h-7 rounded bg-[var(--surface-elevated)] p-0.5 border border-[var(--border-subtle)]" />
                <img src="./assets/jobs/botanist.png" alt="园艺工" className="w-7 h-7 rounded bg-[var(--surface-elevated)] p-0.5 border border-[var(--border-subtle)]" />
                <img src="./assets/ui/aetheryte.png" alt="以太之光" className="w-7 h-7 rounded bg-[var(--surface-elevated)] p-0.5 border border-[var(--border-subtle)]" />
                <img src="./assets/ui/map.png" alt="地图路线" className="w-7 h-7 rounded bg-[var(--surface-elevated)] p-0.5 border border-[var(--border-subtle)]" />
              </div>
            </div>

            <div className="md:col-span-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-elevated)] p-5 flex flex-col justify-between gap-3">
              <div>
                <h3 className="text-base font-bold text-[var(--ink-primary)] m-0 mb-1.5">
                  HQ 工作台极速备战版本装
                </h3>
                <p className="text-sm text-[var(--ink-secondary)] m-0 leading-relaxed">
                  按 7.0 至 7.4 版本一键配齐战职或生产采集套装，自动统计五色幻水、神典石与灵砂。
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <img src="./assets/patches/patch-7.0.png" alt="7.0 版本" className="h-6 w-auto object-contain" />
                <img src="./assets/patches/patch-7.2.png" alt="7.2 版本" className="h-6 w-auto object-contain" />
                <img src="./assets/patches/patch-7.4.png" alt="7.4 版本" className="h-6 w-auto object-contain" />
              </div>
            </div>

            <div className="md:col-span-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-elevated)] p-5 flex flex-col justify-between gap-3">
              <div>
                <h3 className="text-base font-bold text-[var(--ink-primary)] m-0 mb-1.5">
                  市场物价与智能宏仓库
                </h3>
                <p className="text-sm text-[var(--ink-secondary)] m-0 leading-relaxed">
                  查询全区服板子行情与历史走势，桌面端还能存 500 条宏并按配方难度自动匹配。
                </p>
              </div>
              <div className="flex items-center gap-2">
                <img src="./assets/jobs/blacksmith.png" alt="锻铁匠" className="w-7 h-7 rounded bg-[var(--surface-frame)] p-0.5 border border-[var(--border-subtle)]" />
                <img src="./assets/jobs/alchemist.png" alt="炼金术士" className="w-7 h-7 rounded bg-[var(--surface-frame)] p-0.5 border border-[var(--border-subtle)]" />
                <img src="./assets/jobs/culinarian.png" alt="烹调师" className="w-7 h-7 rounded bg-[var(--surface-frame)] p-0.5 border border-[var(--border-subtle)]" />
              </div>
            </div>

            <div className="md:col-span-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-frame)] p-5 flex flex-col justify-between gap-3">
              <div>
                <h3 className="text-base font-bold text-[var(--ink-primary)] m-0 mb-1.5">
                  多端悬浮窗与云同步
                </h3>
                <p className="text-sm text-[var(--ink-secondary)] m-0 leading-relaxed">
                  网页、Windows/macOS 悬浮窗与 Android 端全覆盖，登录 NBB 账号随时同步清单与设置。
                </p>
              </div>
              <div className="rounded border border-[var(--border-subtle)] overflow-hidden bg-[var(--surface-elevated)]">
                <img
                  src="./illustrations/multiplatform-sync.jpg"
                  alt="多平台与云端同步示意图"
                  loading="lazy"
                  className="editorial-illustration w-full h-24 object-cover block"
                />
              </div>
            </div>
          </div>
        </section>

        {/* 全文档 11 章阅读路线索引 */}
        <section className="flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <h2 className="prose-heading text-xl md:text-2xl font-bold text-[var(--ink-primary)] m-0">
              完整文档章节目录
            </h2>
            <p className="text-sm text-[var(--ink-secondary)] m-0">
              共 {MANUAL_CHAPTERS.length} 个专题章节，支持从任意章节开始按需查阅。
            </p>
          </div>

          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-elevated)] divide-y divide-[var(--border-subtle)]">
            {MANUAL_CHAPTERS.map((chapter, index) => (
              <button
                key={chapter.id}
                type="button"
                onClick={() => onStartReading(chapter.id)}
                className="w-full text-left px-4 py-3.5 hover:bg-[var(--surface-frame)] transition-colors cursor-pointer flex items-center justify-between gap-4"
              >
                <div className="min-w-0 flex items-start gap-3">
                  <span className="font-mono-tabular text-xs font-bold text-[var(--ink-muted)] mt-1 w-5 shrink-0">
                    {index + 1}.
                  </span>
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-[var(--ink-primary)]">{chapter.title}</div>
                    <p className="text-xs text-[var(--ink-secondary)] m-0 mt-0.5 truncate">
                      {chapter.summary}
                    </p>
                  </div>
                </div>
                <ArrowRightIcon size={16} className="shrink-0 text-[var(--ink-muted)]" />
              </button>
            ))}
          </div>
        </section>

        <footer className="pt-6 border-t border-[var(--border-subtle)] text-xs text-[var(--ink-muted)] flex flex-wrap items-center justify-between gap-2">
          <span>HqHelper 帮助文档 · 面向《最终幻想XIV》生产采集玩家</span>
          <span>按 Ctrl + K 可随时唤起全站搜索</span>
        </footer>
      </div>
    </div>
  )
}
