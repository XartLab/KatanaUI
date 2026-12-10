// SPDX-License-Identifier: MIT
// 模式「研读视图」（#376，主人 2026-12-10 选 dir-2「Tufte 小多图纸面」做研读复盘）。演示数据：hud-b-data（固定种子）。
import { NarrativeLede, Sidenotes, SmallMultiples } from '../../src/blocks'
import { SourceLine } from '../../src/index'
import { LEDE, RUNNER_ROWS, SIDENOTE_LABELS, SIDENOTES } from '../pages/hud-b-data'
import type { Pattern } from './types'

const ITEMS = RUNNER_ROWS.filter((row) => row.series && row.series.length).map((row) => ({
  key: row.id,
  label: row.name,
  values: row.series!,
}))

function ResearchReadingDemo() {
  return (
    <div className="gal-reading" data-testid="research-reading">
      <div className="gal-reading__main">
        <NarrativeLede segments={LEDE} />
        <SmallMultiples
          label="策略净值，同一纵轴，虚线是开盘净值 100"
          items={ITEMS}
          sharedY
          baseline={100}
          formatValue={(value) => value.toFixed(2)}
          height={72}
          minWidth={140}
        />
        <SourceLine>来源 / 模拟 L2 · 固定种子 20261210 · 演示数据</SourceLine>
      </div>
      <Sidenotes label="旁注" title="旁注 · 最近四条" notes={SIDENOTES} labels={SIDENOTE_LABELS} />
    </div>
  )
}

const pattern: Pattern = {
  id: 'research-reading',
  title: '研读视图',
  summary:
    '复盘与研读：把盘面写成一句话（读数与迷你线嵌在句子里），策略画成同一纵轴的小多图，事件做编号旁注。Paper 主题，颜色只上数字与异常。照 Tufte 的数据墨水比与小多图。',
  Demo: ResearchReadingDemo,
  use: ['盘后复盘、周日复盘、给研报截图：要读、要比，不要盯。', '一屏能读完；超过一屏的拆成几节，每节一句导语。'],
  avoid: ['盘中盯盘用「运行中心」模式：异常要一秒被看见，句子太慢。', '单个序列的深看用 series-explorer。'],
  parts: [
    { page: 'narrative-lede', role: '一句话导语：值、迷你线、旁注上标嵌在句子里' },
    { page: 'small-multiples', role: 'sharedY + baseline：同一纵轴与时间轴，同值同高，短的序列不拉满' },
    { page: 'sidenotes', role: '编号旁注，与导语的上标互链' },
    { page: 'source-line', role: '来源行' },
  ],
  rules: [
    '整页用 Paper 主题（根上 data-theme="paper"，主题只认根元素，不能只给一块区域换）；文档站右上角切到 Paper 看本页。',
    '主栏约 860px、旁注栏约 330px；旁注与正文顶对齐。',
    '颜色只在数字与异常：涨跌色只上数字；警告用正文色加琥珀灯（Paper 下琥珀小字不到 4.5:1）；只有危险词上红。',
    'Paper 下的件放在容器主底（--k-container-primary-background）上，涨跌色才过 4.5:1。',
    '小多图一律同一纵轴，画开盘基准虚线；没开始的策略不画空图，在旁注里说。',
  ],
  source: { label: 'Edward Tufte, small multiples / sidenotes', href: 'https://www.edwardtufte.com/' },
}

export default pattern
