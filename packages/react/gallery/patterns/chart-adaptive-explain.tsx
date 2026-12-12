// SPDX-License-Identifier: MIT
// 模式：图表自适应解释（实验，#396）。出口 @katana-ui/react/labs，接口会改。
// 思路取自 Draco 2（硬约束 + 可学权重的软约束）、Tableau Explain Data / Power BI Smart Narrative（解释从数据语义生成），只取思路，不取代码。
import { useMemo, useState } from 'react'
import { Button, Switch, ToggleGroup, ToggleGroupItem } from '../../src/index'
import { chartTierParts } from '../../src/lib/chart/chart-kit/use-chart-tier.ts'
import { EXPLAIN_LEVELS, useAdaptiveExplain, type ChartSemantics, type ExplainLevel, type Fact } from '../../src/labs'
import { EquityCurve } from '../../src/quant'
import { DEMO_EQUITY, dateText } from '../research-data'
import type { Pattern } from './types'

const thousands = (value: number) => Math.round(value).toLocaleString('en-US')
const VALUES = DEMO_EQUITY.map((p) => p.equity)
const START = VALUES[0]!
const SEMANTICS: ChartSemantics = {
  kind: 'gallery-equity-demo',
  measure: 'level',
  better: 'higher',
  baseline: START,
  normal: { from: START * 0.92, to: START * 1.35 },
}
const LABELS = {
  drawdown: '回撤',
  time: '时刻',
  scale: { group: '纵轴', linear: '线性', log: '对数' },
  brush: { start: '窗口起点', end: '窗口终点', window: '窗口位置' },
  actions: { group: '图的操作', table: '表格视图', exportCsv: '导出 CSV', fullscreen: '全屏' },
}
const LEVEL_TEXT: Record<ExplainLevel, string> = { 0: '0 只有图', 1: '1 标注', 2: '2 结论', 3: '3 口径' }
const DENSITY_TEXT = { low: '少', medium: '中', high: '多' }

function factText(fact: Fact): string {
  const v = thousands(fact.value)
  switch (fact.type) {
    case 'latest':
      return `最新 ${v}`
    case 'extreme':
      return `${fact.which === 'max' ? '最高' : '最低'} ${v}`
    case 'cross':
      return `${fact.direction === 'up' ? '升过' : '跌破'}起点 ${v}`
    case 'outside':
      return `${fact.side === 'above' ? '高于' : '低于'}正常区间，连续 ${fact.run} 周`
  }
}

function Demo() {
  const [enabled, setEnabled] = useState(false)
  const parts = chartTierParts('full')
  const a = useAdaptiveExplain({ semantics: SEMANTICS, values: VALUES, parts, enabled })
  const { explanation } = a
  const annotations = useMemo(
    () => ({
      label: '解释标注',
      tracks: [{ key: 'explain', label: '解释' }],
      events: explanation.annotations.map((fact, i) => ({
        key: `${fact.type}-${i}`,
        time: DEMO_EQUITY[fact.index]!.time,
        track: 'explain',
        label: factText(fact),
        tone: fact.sentiment === 'good' ? ('ok' as const) : fact.sentiment === 'bad' ? ('danger' as const) : undefined,
      })),
    }),
    [explanation.annotations],
  )
  const h = explanation.headline
  return (
    <div className="gal-stack" style={{ width: '100%', maxWidth: 760 }}>
      <p className="gal-note">
        演示数据（固定种子合成）。实验默认关着；打开后，下面的操作会记进这台机器的浏览器存储，只记「往哪一档推过几次」，不记数据。
      </p>
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 16 }}>
        <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
          <Switch checked={enabled} onCheckedChange={setEnabled} aria-label="打开自适应解释实验" />
          自适应解释（实验）
        </label>
        <ToggleGroup
          size="sm"
          aria-label="解释到哪一层"
          disabled={!enabled}
          value={String(a.level)}
          onValueChange={(next) => next && a.record({ type: 'setLevel', level: Number(next) as ExplainLevel })}
        >
          {EXPLAIN_LEVELS.map((l) => (
            <ToggleGroupItem key={l} value={String(l)}>
              {LEVEL_TEXT[l]}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
        <Button size="sm" variant="default" disabled={!enabled} onClick={() => a.record({ type: 'dismiss' })}>
          标注太多
        </Button>
        <Button size="sm" variant="default" disabled={!enabled} onClick={() => a.record({ type: 'more' })}>
          要更多标注
        </Button>
        <Button size="sm" variant="ghost" disabled={!enabled} onClick={a.reset}>
          清掉学到的
        </Button>
      </div>
      <p className="gal-note">
        现在：{LEVEL_TEXT[a.level]} · 标注密度{DENSITY_TEXT[a.density]} · 记过 {a.samples} 次反馈
        {enabled ? '' : '（实验关着，永远是默认档）'}
      </p>
      {h ? (
        <p>
          这段时间权益从 {thousands(h.from)} 到 {thousands(h.to)}，{h.delta >= 0 ? '多了' : '少了'}{' '}
          {thousands(Math.abs(h.delta))}。
        </p>
      ) : null}
      <EquityCurve
        points={DEMO_EQUITY}
        title="权益曲线"
        name="权益"
        label="示例：按用户反馈调整解释层级的权益曲线"
        axis={thousands}
        formatTime={dateText}
        labels={LABELS}
        annotations={annotations.events.length ? annotations : undefined}
      />
      {explanation.method ? (
        <p className="gal-note">
          口径：周末收盘权益；起点 {thousands(START)} 是基准线，正常区间是起点的 92%–135%（演示设定）。
        </p>
      ) : null}
    </div>
  )
}

const pattern: Pattern = {
  id: 'chart-adaptive-explain',
  title: '图表自适应解释（实验）',
  summary: '图表按这个用户的反馈，自己调整解释到哪一层、标注多密。学习只在用户本地，默认关着。',
  Demo,
  use: [
    '同一类图天天看、不同用户要的解释深浅不一样：新手要结论和口径，老手只要图。',
    '图的数有明确意思（基准线、正常区间、越高越好还是越低越好），写得出 ChartSemantics。',
  ],
  avoid: [
    '高频刷新的行情面（盘口、逐笔）：解释会跟着跳，改用固定的阈值与标注轨道。',
    '数没有好坏、也没有基准的图：事实只剩最新值和极值，学不出什么，直接给固定标注。',
  ],
  parts: [
    { page: 'equity-curve', role: '画图；解释标注走它的标注轨道（annotations）' },
    { page: 'toggle-group', role: '用户自己选解释层级，这是最强的反馈' },
    { page: 'switch', role: '实验开关' },
  ],
  rules: [
    '解释分四层：0 只有图；1 直接标注（最新值、越过基准、出了正常区间、极值，按这个先后取）；2 加一句结论（起点到终点变了多少）；3 加口径。',
    '标注密度三档：少 1 个（只留最新值）、中 3 个、多 6 个。',
    '包里不带语言：库只算结构化事实（类型、数、在序列里的位置），文字由调用方写；每个事实的位置都能指回输入序列。',
    '反馈只有四种：自己选层级（+1）、嫌标注多（往少推 +1）、要更多（往多推 +1）、钉住或停留（认可当前档 +0.5）。只记计数，不记数据、品种与时间。',
    '用户的明确操作当场生效（选层级、嫌多、要更多），只管这次打开；学到的决定下次打开时的默认档。',
    '学法：分数 = 先验 + 计数，每次反馈旧计数乘 0.98（约 35 次后减半）；默认档先验 2、其余 1，所以一次误点不改样子，同向两次才改。',
    '硬约束压在学到的东西上：变矮三档里不画标注的档（compact、minimal）层级一律是 0，这时的反馈不记。',
    '存在用户本地（默认 localStorage，键 katana-ui:adaptive-explain:<图的类别>），带版本，版本不符或坏了当没学过；「清掉学到的」删掉这一类图的存档。',
    '实验默认关着；关着时输出等于默认档（标注、中密度）。',
  ],
  source: { label: 'Draco 2（UW Interactive Data Lab）', href: 'https://github.com/cmudig/draco2' },
}

export default pattern
