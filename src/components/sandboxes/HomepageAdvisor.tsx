import { useState } from 'react'
import { ArrowRightIcon, CheckCircleIcon } from '@phosphor-icons/react'

interface ScenarioRecommendation {
  id: string
  label: string
  targetName: string
  chapterId: string
  sectionId?: string
  iconSrc: string
  reason: string
  steps: string[]
}

const SCENARIOS: ScenarioRecommendation[] = [
  {
    id: 'patch-gear',
    label: '新版本做全套战职或生产采集绿装',
    targetName: 'HQ 工作台',
    chapterId: 'hq-workbench',
    iconSrc: './assets/patches/patch-7.4.png',
    reason: 'HQ 工作台按版本与职业分好了全部新绿装，双击职业即可加主副手，还能直接统计五色幻水和神典石。',
    steps: [
      '在顶部选定新版本号（如 7.4）',
      '点击职业并勾选需要制作套装或工具',
      '在右侧统计区查看报表或一键导出 Excel',
    ],
  },
  {
    id: 'custom-craft',
    label: '自由制作家具、幻化或职业任务清单',
    targetName: '配方计算器（原工作流）',
    chapterId: 'workflow',
    iconSrc: './assets/jobs/carpenter.png',
    reason: '装载全游戏全部配方，内置职业任务/幻境武器等预设套组，支持多标签清单和推荐流程进度勾选。',
    steps: [
      '在左侧制作笔记搜索或从自定清单一键导入',
      '切到 BC 视图在专业报表填好背包已有存货',
      '打开推荐流程查看采集路径图并按步骤勾选完成',
    ],
  },
  {
    id: 'timed-gather',
    label: '蹲点采集限时传说素材怕错过',
    targetName: '采集时钟',
    chapterId: 'gather-clock',
    iconSrc: './assets/ui/gathering-limited.png',
    reason: '实时显示艾欧泽亚时间剩余窗口与地图坐标，支持声音、桌面弹窗、Bark 手机推送与游戏闹钟宏。',
    steps: [
      '用 Ctrl+K 快搜定位目标限时矿点/草点',
      '点亮铃铛图标订阅，并将排序设为剩余时间',
      '选择声音或 Bark 推送，或直接导出 /alarm 宏',
    ],
  },
  {
    id: 'scrip-farm',
    label: '冲紫票或橙票兑换秘籍与魔晶石',
    targetName: '工票计算',
    chapterId: 'calculators',
    sectionId: '工票计算-目标反推与自由组合',
    iconSrc: './assets/jobs/culinarian.png',
    reason: '输入还差多少张工票并选好收藏品，立即向上取整反推制作个数并算清全套素材。',
    steps: [
      '进入「实用工具 -> 工票计算」并保持目标模式',
      '输入目标紫票/橙票数并选定顺手的收藏品',
      '需要深度管理时点击「加入工作流」同步清单',
    ],
  },
  {
    id: 'raid-food',
    label: '备战零式绝本需要批量做食物和爆发药',
    targetName: '食药计算',
    chapterId: 'calculators',
    sectionId: '食药计算-开荒食物与爆发药',
    iconSrc: './assets/jobs/alchemist.png',
    reason: '按版本集合全部主流副本食物与炼金宝水，按实际单次产量自动换算，并可一键看市场利润。',
    steps: [
      '进入「实用工具 -> 食药计算」选定对应版本',
      '加减需要筹备的食物与爆发药数量',
      '在右侧检查灵砂需求或点「成本/收益分析」比价',
    ],
  },
]

interface HomepageAdvisorProps {
  onNavigate: (chapterId: string, sectionId?: string) => void
}

export function HomepageAdvisor({ onNavigate }: HomepageAdvisorProps) {
  const [selectedId, setSelectedId] = useState<string>(SCENARIOS[0].id)
  const active = SCENARIOS.find((item) => item.id === selectedId) ?? SCENARIOS[0]

  return (
    <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-elevated)] p-5 md:p-6">
      <div className="flex flex-col gap-5 lg:grid lg:grid-cols-12 lg:gap-6">
        <div className="lg:col-span-5 flex flex-col gap-2">
          <div className="text-sm font-semibold text-[var(--ink-primary)] mb-1">
            选择你当前最常遇到的目标：
          </div>
          {SCENARIOS.map((item) => {
            const isSelected = item.id === active.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedId(item.id)}
                className={`text-left px-3.5 py-2.5 rounded-md border text-sm transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                  isSelected
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--ink-primary)] font-semibold'
                    : 'border-[var(--border-subtle)] bg-[var(--surface-canvas)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]'
                }`}
              >
                <span className="truncate">{item.label}</span>
                {isSelected && (
                  <CheckCircleIcon size={16} weight="duotone" className="shrink-0 text-[var(--accent)]" />
                )}
              </button>
            )
          })}
        </div>

        <div className="lg:col-span-7 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-canvas)] p-5 flex flex-col justify-between gap-4">
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-3">
              <img
                src={active.iconSrc}
                alt={active.targetName}
                className="w-10 h-10 rounded-md object-contain bg-[var(--surface-subtle)] p-1 border border-[var(--border-subtle)]"
              />
              <div>
                <div className="text-xs text-[var(--ink-muted)]">推荐首选功能</div>
                <div className="text-lg font-bold text-[var(--ink-primary)]">{active.targetName}</div>
              </div>
            </div>
            <p className="text-sm text-[var(--ink-secondary)] leading-relaxed m-0">
              {active.reason}
            </p>
            <div className="pt-2 border-t border-[var(--border-subtle)]">
              <div className="text-xs font-semibold text-[var(--ink-muted)] mb-2">推荐操作路线</div>
              <ol className="m-0 pl-0 list-none flex flex-col gap-2">
                {active.steps.map((step, index) => (
                  <li key={step} className="flex items-start gap-2.5 text-sm text-[var(--ink-primary)]">
                    <span className="inline-flex items-center justify-center w-5 h-5 rounded bg-[var(--accent-soft)] text-[var(--accent)] font-mono-tabular text-xs font-bold shrink-0 mt-0.5">
                      {index + 1}
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="button"
              onClick={() => onNavigate(active.chapterId, active.sectionId)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md text-sm font-semibold bg-[var(--accent)] text-[var(--accent-ink)] hover:bg-[var(--accent-hover)] transition-transform active:scale-[0.98] cursor-pointer whitespace-nowrap"
            >
              <span>阅读完整操作说明</span>
              <ArrowRightIcon size={16} weight="bold" />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
