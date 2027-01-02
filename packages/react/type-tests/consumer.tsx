// SPDX-License-Identifier: MIT
// 使用方类型测试（#398，照 lightweight-charts 的 type-tests）：站在 KATANAview 的位置，只引 api/ 里的公开接口快照。
// 只编译不执行；@ts-expect-error 那几行是错误用法，哪天不报错了（接口变松）这里就红。
import {
  Button,
  Code,
  SearchField,
  useLinkGroup,
  type CodeProps,
  type CodeVariant,
  type QuoteRow,
} from '@katana-ui/react'
import { snappy } from '@katana-ui/react/motion'
import { freezeMotion, resumeMotion, stepMotion, toGsap, type MotionTokenName } from '@katana-ui/react/motion-driver'
import { formatPrice } from '@katana-ui/react/quant/format'
import { Watchlist } from '@katana-ui/react/quotes'
import { DataGrid, type GridColumn } from '@katana-ui/react/blocks'
import { LimitLadder, type LimitLadderProps, type LimitLadderLabels } from '@katana-ui/react/quant'
import {
  TurnoverForecast,
  auctionStepColumn,
  boardColumn,
  limitStatusColumn,
  streakColumn,
  type TurnoverForecastInput,
} from '@katana-ui/react/cn'

const appearance: CodeVariant = 'plain'
const identifier: CodeProps = { text: '8a171ab', variant: appearance }
export const inlineCode = <Code {...identifier} />
// @ts-expect-error 代码是保留空格的原始文本
export const numericCode = <Code text={123} />
// @ts-expect-error 行内代码只有 muted 与 plain 两种外观
export const wrongVariant = <Code text="main" variant="chip" />

type LadderWrapper = LimitLadderProps & { title: string }
export function ladder({ title, ...props }: LadderWrapper) {
  return (
    <section aria-label={title}>
      <LimitLadder {...props} />
    </section>
  )
}
declare const upLabels: LimitLadderLabels
export const up = <LimitLadder levels={[]} labels={upLabels} />
// @ts-expect-error 跌停方向需要独立的汇总与状态文案
export const down = <LimitLadder direction="down" levels={[]} labels={upLabels} />
declare const input: TurnoverForecastInput
export const forecast = <TurnoverForecast {...input} />

const row: QuoteRow = { id: 'btc', symbol: 'BTCUSDT', last: 97000.5, change: 120, changePct: 0.12 }
// @ts-expect-error 行情行少了 changePct
const broken: QuoteRow = { id: 'eth', symbol: 'ETHUSDT', last: 3500, change: -2 }

export const price: string = formatPrice(row.last, { tick: 0.01 })
// @ts-expect-error 价格要的是数，不是字符串
formatPrice('97000', { tick: 0.01 })

const columns: GridColumn<QuoteRow>[] = [
  { id: 'symbol', type: 'symbol', value: (r) => r.symbol },
  { id: 'last', type: 'price', value: (r) => r.last },
  streakColumn({ id: 'streak', value: () => 2 }),
  limitStatusColumn({ id: 'status', value: () => 'sealed' }),
  boardColumn({ id: 'board', value: (r) => r.symbol }),
  auctionStepColumn({ id: 'auction', value: () => [] }),
]
// @ts-expect-error 没有 'money' 这种列类型
const badColumn: GridColumn<QuoteRow> = { id: 'x', type: 'money' }

export const spring = snappy
export function useDemo() {
  return useLinkGroup('chart')
}
export const ui = (
  <>
    <Button size="sm">ok</Button>
    {/* @ts-expect-error Button 没有 outline 变体 */}
    <Button variant="outline">x</Button>
  </>
)
// oxlint-disable-next-line typescript/no-meaningless-void-operator -- 读一下触发重排或标记已用，void 是有意写的
void [broken, badColumn, columns, Watchlist, DataGrid]

freezeMotion()
stepMotion(16)
resumeMotion()
const token: MotionTokenName = 'settle'
export const gsapSeconds: number = toGsap(token).duration
// @ts-expect-error 令牌名只能是已定义的几条
toGsap('bouncy')

export const search = (
  <>
    <SearchField label="搜索" variant="ghost" size="lg" onSubmit={(_q: string) => {}} labels={{ clear: '清空' }} />
    {/* @ts-expect-error SearchField 只有 outline 和 ghost 两种变体 */}
    <SearchField label="搜索" variant="filled" />
    {/* @ts-expect-error SearchField 只有 sm / md / lg 三档高度 */}
    <SearchField label="搜索" size="xl" />
  </>
)
