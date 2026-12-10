// SPDX-License-Identifier: MIT
// 模式「运行中心」（#376，主人 2026-12-10 在 design-pipeline 方向阶段选 dir-1「终末地左线终端」做日常 HUD）。
// 语法出处：XartLab/design-pipeline examples/arknights-endfield-ui-kit 的 GRAMMAR.md（同组织，MIT）；方向样张 direction-previews/dir-1。
// 演示数据：hud-b-data（固定种子，不是行情、不是账户）。
import { useState } from 'react'
import { BreadthStrip } from '../../src/quant'
import { HudReadout, RunnerBoard } from '../../src/blocks'
import {
  HudTitle,
  Led,
  Lettering,
  SideNav,
  Slogan,
  SourceLine,
  Sparkline,
  Tag,
  type SideNavGroup,
} from '../../src/index'
import { BREADTH, BREADTH_LABELS, HUD_INDICES, HUD_POINTS, RUNNER_LABELS, RUNNER_ROWS, walk } from '../pages/hud-b-data'
import type { Pattern } from './types'

const NAV: SideNavGroup[] = [
  {
    id: 'desk',
    title: 'DESK',
    items: [
      { id: 'overview', code: 'K-01', label: '总览', href: '#overview' },
      { id: 'market', code: 'K-02', label: '行情', href: '#market' },
      { id: 'run', code: 'K-03', label: '运行中心', href: '#run' },
      { id: 'positions', code: 'K-04', label: '持仓', href: '#positions' },
      { id: 'orders', code: 'K-05', label: '委托', href: '#orders' },
      { id: 'research', code: 'K-06', label: '研究', href: '#research' },
      { id: 'log', code: 'K-07', label: '日志', href: '#log' },
    ],
  },
]

const INDEX = walk(20261210, 207, 100.42, 0.16)

function RunCenterDemo() {
  const [focused, setFocused] = useState<string | null>(RUNNER_ROWS.find((row) => row.state === 'breach')?.id ?? null)
  return (
    <div className="gal-runcenter" data-testid="run-center">
      <aside className="gal-runcenter__nav">
        <div className="gal-runcenter__brand">
          <Lettering text="KATANA" height={20} stencil={0.06} decorative />
        </div>
        <SideNav variant="rail" groups={NAV} current="run" aria-label="工作台" />
      </aside>
      <main className="gal-runcenter__main">
        <HudTitle
          page="自动化运行 · 一屏总览"
          title="运行中心"
          meta={
            <>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <Led tone="ok" small label="已连接" />
                已连接
              </span>
              <span style={{ fontVariantNumeric: 'tabular-nums' }}>盘中 14:27:03</span>
              <Tag outlined>SIM</Tag>
            </>
          }
        />
        <div className="gal-runcenter__grid">
          <section aria-label="行情" className="gal-runcenter__market">
            <HudReadout
              label="指数"
              items={HUD_INDICES}
              layout="rows"
              renderValue={(text) => <Lettering text={text.replace(/[  ]/g, ' ').replace('−', '-')} height={20} />}
            />
            <Sparkline values={INDEX} label="上证分时，开盘后 207 分钟" variant="area" tone="flat" />
            <BreadthStrip {...BREADTH} labels={BREADTH_LABELS} bar />
          </section>
          <section aria-label="策略" className="gal-runcenter__runners">
            <RunnerBoard
              label="策略运行"
              rows={RUNNER_ROWS}
              labels={RUNNER_LABELS}
              points={HUD_POINTS}
              baseline={100}
              focusedId={focused}
              onFocusChange={setFocused}
            />
          </section>
        </div>
        <footer className="gal-runcenter__foot">
          <Slogan>KATANA · PRECISION INSTRUMENT · SIMULATED FEED</Slogan>
          <SourceLine stale={{ since: '14:26:40', source: 'L2-B' }} labels={{ stale: '过期' }}>
            来源 / 模拟 L2 · 固定种子 20261210 · 演示数据
          </SourceLine>
        </footer>
      </main>
    </div>
  )
}

const pattern: Pattern = {
  id: 'run-center',
  title: '运行中心',
  summary:
    '盘中长挂、一眼看清行情与自动化系统：什么在动、谁在跑、刚变了什么；异常一秒内被看见。日常 HUD 的骨架，照「终末地左线终端」语法，颜色用 Graphite。',
  Demo: RunCenterDemo,
  use: [
    '盯盘工作台的一屏总览：左导航、右上页头、左中行情、右侧策略、页脚来源。',
    '大屏或桌面常开；手机上导航换行、不出血。',
  ],
  avoid: [
    '复盘与研读（要读、要比）用「研读视图」模式：纸面、一句话导语、小多图、旁注。',
    '单个策略的详情用 strategy-report，不在运行中心里展开。',
  ],
  parts: [
    { page: 'side-nav', role: 'variant="rail"：当前项强调色块出血到左缘，K- 代号' },
    { page: 'hud-title', role: '右上页头：// 页名、[ 标题 ]、连接灯 + 时钟 + 模式' },
    { page: 'hud-readout', role: '指数读数，renderValue 交给 Lettering 画窄体数字' },
    { page: 'sparkline', role: '上证分时（中性色，地形）' },
    { page: 'breadth-strip', role: '涨跌家数、涨跌停、停牌与成交' },
    { page: 'runner-board', role: '策略行：灯 + 固定词 + 原因、同一时间轴迷你线、盈亏、容量条' },
    { page: 'source-line', role: '来源行与过期标记' },
    { page: 'slogan', role: '页脚宽字距标语（装饰）' },
    { page: 'lettering', role: '品牌字与读数' },
  ],
  rules: [
    '一条公共左线：品牌、导航文字、页脚来源都对齐导航文字的左边（误差 ≤ 0.5%W）；导航当前项色块从容器左缘 0 出血。',
    '页头右对齐到内容区右缘（0.94W 一线）；左导航与右页头成对角平衡，中间留一块空。',
    '强调色只给导航当前项与焦点行；越限用危险色并写词；整屏强调色面积 ≤ 1%。',
    '字号：标题 28 / 标签 12（2.3 倍，不超过 3 倍）；读数比标签大两档；数据字 ≥ 12px。',
    '留白：一块连续的空至少占内容区的三分之一；超出密度预算删标签，不缩字号。',
    '高频刷新的读数不加装饰动效：数值原地变，方向底色一次 ≤ 300ms；状态切换硬切。',
  ],
  source: { label: 'design-pipeline 终末地 UI 套件', href: 'https://github.com/XartLab/design-pipeline/pull/459' },
}

export default pattern
