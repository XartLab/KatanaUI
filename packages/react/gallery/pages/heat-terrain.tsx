// SPDX-License-Identifier: MIT
import { useState, type CSSProperties } from 'react'
import { ToggleGroup, ToggleGroupItem } from '../../src/index.ts'
import {
  HeatTerrain,
  type HeatTerrainSelection,
  type MatrixHeatColumn,
  type MatrixHeatRow,
  type TerrainView,
} from '../../src/quant/index.ts'

// 热力地形（KatanaUI #554）的文档页演示。数据是编的闭式公式，不是行情；文字由这里传。
const DAYS: MatrixHeatColumn[] = [
  '12-07',
  '12-08',
  '12-09',
  '12-10',
  '12-11',
  '12-14',
  '12-15',
  '12-16',
  '12-17',
  '12-18',
].map((day) => ({ id: day, label: day }))
const THEMES = [
  '机器人',
  '算力租赁',
  '创新药',
  '固态电池',
  '大消费',
  '商业航天',
  '低空经济',
  'PCB',
  '军工',
  '可控核聚变',
  '白酒',
  '含超长名字的示例题材概念',
]
const LABELS = {
  chart: '题材涨停只数（示例数据）',
  hint: '方向键走格，回车选中，Shift 加方向键转视角，加减号缩放，Esc 复位。',
  reset: '复位',
  value: '涨停',
  reason: '说明',
  legend: { low: '少', high: '多' },
  none: '没有数据',
}
/** 每个题材一座山：起势、见顶、退潮的日子各不相同；seed 换一批。 */
const themeRows = (seed: number): MatrixHeatRow[] =>
  THEMES.map((label, r) => ({
    id: label,
    label,
    cells: DAYS.map((_, c) => {
      if (r === 3 && c === 4) return { value: null, reason: '这天没取到' }
      const top = 4 + ((r * 7 + seed * 5) % 13)
      const day = ((r * 3 + seed * 2) % 11) - 0.5
      return { value: Math.max(0, Math.round(top * Math.exp(-((c - day) ** 2) / (3 + (r % 4) * 2)) - 0.6)) }
    }),
  }))
const SETS = { 近: themeRows(1), 前: themeRows(4) }

export function HeatTerrainDemo() {
  const [view, setView] = useState<TerrainView>('terrain')
  const [set, setSet] = useState<keyof typeof SETS>('近')
  const [picked, setPicked] = useState<HeatTerrainSelection | null>(null)
  return (
    <div className="gal-stack" style={{ width: '100%', maxWidth: 860 }}>
      <p className="gal-note">示例数据，不是行情。拖动转视角，点一根柱子推近，再点一次或按 Esc 回来。</p>
      <div style={{ display: 'flex', gap: 12 }}>
        <ToggleGroup value={view} onValueChange={(next) => next && setView(next as TerrainView)} aria-label="看法">
          <ToggleGroupItem value="plane">平面</ToggleGroupItem>
          <ToggleGroupItem value="terrain">立体</ToggleGroupItem>
        </ToggleGroup>
        <ToggleGroup value={set} onValueChange={(next) => next && setSet(next as keyof typeof SETS)} aria-label="时段">
          <ToggleGroupItem value="近">近两周</ToggleGroupItem>
          <ToggleGroupItem value="前">前两周</ToggleGroupItem>
        </ToggleGroup>
      </div>
      <div data-gallery-terrain="themes" style={{ '--k-ht-color': 'var(--pnl-up)' } as CSSProperties} data-updown="cn">
        <HeatTerrain
          view={view}
          columns={DAYS}
          rows={SETS[set]}
          selected={picked}
          onSelect={setPicked}
          labels={LABELS}
        />
      </div>
      <p data-testid="terrain-picked">选中：{picked ? `${picked.row} · ${picked.column}` : '无'}</p>
    </div>
  )
}
