// SPDX-License-Identifier: MIT
// aria-valuenow / min / max 不出科学计数法（#506）：给 NumberInput、BrushStrip、RangeHistogramSlider、Meter 喂 1e-17、1e21、-0、NaN，
// 断言真渲染出来的属性是十进制（不含 e、不是 NaN / Infinity），axe 不报 aria-valid-attr-value。
// 修之前这条是红的：属性里写着 1e-17、1e+21、NaN。只断言属性与 axe，不加截图（云会话出的图不能当基线，#482）。
import axe from 'axe-core'
import { describe, expect, test } from 'vite-plus/test'
import { Meter } from '../src/blocks/index.ts'
import { NumberInput } from '../src/patterns/number-input.tsx'
import { RangeHistogramSlider } from '../src/patterns/range-histogram-slider.tsx'
import { BrushStrip } from '../src/quant/index.ts'
import { mount } from './render.tsx'

const settle = () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
const noop = () => {}
const brushLabels = { start: '起点', end: '终点', window: '窗口' }
const values = Array.from({ length: 30 }, (_, i) => 100 + Math.sin(i / 3) * 10)

const items: Record<string, React.ReactNode> = {
  'NumberInput：极小值、极大范围': (
    <NumberInput label="价格" value={1e-17} min={-1e21} max={1e21} onValueChange={noop} />
  ),
  'NumberInput：-0 与 NaN 边界': <NumberInput label="价格" value={-0} min={Number.NaN} onValueChange={noop} />,
  'BrushStrip：窗口起点是浮点残差': (
    <BrushStrip values={values} value={[1e-17, 12]} formatX={String} labels={brushLabels} onValueChange={noop} />
  ),
  'RangeHistogramSlider：上下界 1e-17 与 1e21': (
    <RangeHistogramSlider
      counts={[1, 3, 2, 5]}
      min={1e-17}
      max={1e21}
      value={[1e-17, 1e21]}
      onValueChange={noop}
      label="区间"
      labels={{ low: '下界', high: '上界' }}
    />
  ),
  'Meter：1e21 的上限': <Meter label="DEV" value={2.7755575615628914e-17} max={1e21} />,
}

describe('aria-value* 写十进制（#506）', () => {
  for (const [name, node] of Object.entries(items))
    test(name, async () => {
      await mount(node)
      await settle()
      const attrs = [...document.body.querySelectorAll('[aria-valuenow], [aria-valuemin], [aria-valuemax]')].flatMap(
        (el) =>
          ['aria-valuenow', 'aria-valuemin', 'aria-valuemax'].flatMap((attr) => {
            const text = el.getAttribute(attr)
            return text === null ? [] : [`${attr}=${text}`]
          }),
      )
      expect(attrs.length, '件里要真有 aria-value* 属性，不然这条测不到东西').toBeGreaterThan(0)
      expect(attrs.filter((a) => /e|NaN|Infinity/i.exec(a.split('=')[1]!) !== null)).toEqual([])
      const result = await axe.run(document.body, { runOnly: ['aria-valid-attr-value'] })
      expect(result.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.html).join(' | ')}`)).toEqual([])
    })
})
