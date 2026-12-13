# CalendarHeatmap

月历格：底色是收益（或换手）的低饱和发散热力，格内日期左上、数值右下，左下点阵事件点（最多 3 个，更多写 +n）；休市日灰底写「休」，今天强调色描边，周标 W40。切「事件」视图时格子不着色。mode 为 year 是整年的格子。对设计稿的 Calendar 卡；功能参照 Arc 的 Activity heatmap。

## Provide

`*` marks a required prop.

### CalendarHeatmap

日期是不带时区的日历日 YYYY-MM-DD，用 @internationalized/date 的 CalendarDate 算（不碰本地时区）。样式在 theme/calendar-heatmap.css。年视图用的是整年的格子（一周一列），不是 12 个缩小月历（待定：第一版先做整年格子）。

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `view="level" / levelNames / levelShare` | `'level' / [5 个档名] / { days, label }` | — | #433：按 day.level（0–4，sentimentLevel 算）着情绪温度同一套五档色（混 40% 格底），休市与 level 为 null 的格不着色；levelNames 画档位图例；levelShare 在下面画近 N 个有档位的交易日（到 today 为止）各档占比条，每档写整数百分比、相加 100。 |
| `loading / loadingText / error / emptyDescription` | `ChartStatusProps` | — | 图表契约的三种状态（#289）：加载 200ms 后才出标记、出错带原始错误与重试；空的标题沿用原有的空文字。 |
| `days` | `{ date, value, open?, events? }[]` | — | value 没有数据传 null（与 0 持平分开）；open 为 false 是休市日；events 是事件点（tone 为 holding / high 的画琥珀点）。 |
| `mode / month` | `month \| year / YYYY-MM` | `month` | 月历显示哪个月（不给取最晚那天所在的月）；year 用 from / to。 |
| `view` | `pnl \| turnover \| events` | `pnl` | 收益用发散色；换手用序数色 seq；事件视图格子不着色、列事件文字。 |
| `today` | `string` | — | 今天：强调色描边；晚于今天的日子不着色、只有事件点。 |
| `weekStart` | `0 \| 1` | `1` | 一周从周日（0）还是周一（1）起。 |
| `weekdayLabels / monthLabels / weekLabel / closedLabel` | `strings` | — | 星期、月份、周标（W40）与「休」，文字由调用方按界面语言传。 |
| `formatValue / describe` | `functions` | — | 格里的数值怎么写；选中的一天读成一句（读数行与读屏）。 |
| `total / toolbar` | `{ text, value } / ReactNode` | — | 顶行右侧的月合计（按正负用涨跌色）；左边放视图切换与月份说明。 |
| `actionLabels / tableHeads` | `object` | — | 右上角三件与表格视图的文字；导出与全屏回调不给就不画，表格视图总有。 |
| `onSelect` | `(date: string) => void` | — | 点一天或选中后按 Enter（写联动 range）。 |
| `reveal` | `boolean` | `false` | 进场时格子依次淡入长大（年视图一列一列、月历一天一天）；月份或区间变了会重播。 |

## Usage

```tsx
// SPDX-License-Identifier: MIT
import { useState } from 'react'
import { CalendarHeatmap, type CalendarDay, type CalendarEvent } from '@katana-ui/react/quant'

export function seeded(seed: number): () => number {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let t = state
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** 随机游走：从 start 起 count 个点，每步 ±step 内。 */

const CAL_FROM = '2025-11-15'

const CAL_TO = '2026-11-14'

const CAL_EVENTS: Record<string, CalendarEvent[]> = {
  '2026-09-30': [{ label: '300750 财报', kind: '财报' }],
  '2026-10-08': [{ label: '600519 分红', kind: '分红', tone: 'holding' }],
  '2026-10-09': [
    { label: '00700 财报', kind: '财报' },
    { label: '宏观数据', kind: '宏观' },
  ],
  '2026-10-13': [{ label: '002475 解禁', kind: '解禁', tone: 'high' }],
  '2026-10-15': [{ label: 'CPI', kind: '宏观' }],
  '2026-10-19': [
    { label: '300750 分红', kind: '分红' },
    { label: '宏观数据', kind: '宏观' },
    { label: '002475 解禁', kind: '解禁', tone: 'holding' },
  ],
  '2026-10-21': [{ label: '600519 财报', kind: '财报' }],
  '2026-10-27': [
    { label: 'A', kind: '财报' },
    { label: 'B', kind: '财报' },
    { label: 'C', kind: '分红' },
    { label: 'D', kind: '解禁', tone: 'high' },
    { label: 'E', kind: '宏观' },
  ],
}

export const CAL_DAYS: CalendarDay[] = (() => {
  const next = seeded(7)
  const out: CalendarDay[] = []
  for (let ms = Date.UTC(2025, 10, 15); ms <= Date.UTC(2026, 10, 14); ms += 86_400_000) {
    const weekday = new Date(ms).getUTCDay()
    const date = new Date(ms).toISOString().slice(0, 10)
    const events = CAL_EVENTS[date]
    if (weekday === 0 || weekday === 6) out.push({ date, value: null, open: false, events })
    else out.push({ date, value: Math.round((next() - 0.46) * 2000), events })
  }
  return out
})()

export const CAL_PROPS = {
  weekdayLabels: ['日', '一', '二', '三', '四', '五', '六'],
  monthLabels: Array.from({ length: 12 }, (_, i) => `${i + 1}月`),
  weekLabel: (week: number) => `W${week}`,
  closedLabel: '休',
  formatValue: (value: number) => (value > 0 ? '+' : '') + value,
  describe: (date: string, value: number | null) =>
    `${date}  ${value === null ? '休市或没有数据' : (value > 0 ? '+' : '') + value}`,
  legend: { down: '亏', up: '盈' },
  actionLabels: { group: '图工具', table: '表格视图', exportCsv: '导出 CSV', fullscreen: '全屏' },
  tableHeads: { date: '日期', value: '数值' },
} as const

export function CalendarHeatmapUsage() {
  const [view, setView] = useState<'pnl' | 'turnover' | 'events'>('pnl')
  const [picked, setPicked] = useState('')
  const month = CAL_DAYS.filter((day) => day.date.startsWith('2026-10'))
  const sum = month.reduce((t, day) => t + (day.date <= '2026-10-19' ? (day.value ?? 0) : 0), 0)
  return (
    <>
      <div className="gal-wide" data-gallery-calendar="month" style={{ maxWidth: 620 }}>
        <CalendarHeatmap
          {...CAL_PROPS}
          days={CAL_DAYS}
          month="2026-10"
          today="2026-10-19"
          view={view}
          label="示例收益日历 2026-10"
          total={{ text: `${sum > 0 ? '+' : ''}${sum}`, value: sum }}
          toolbar={
            <span className="gal-row" role="group" aria-label="视图">
              {(['pnl', 'turnover', 'events'] as const).map((v) => (
                <button key={v} type="button" aria-pressed={view === v} onClick={() => setView(v)} data-view={v}>
                  {v === 'pnl' ? '收益' : v === 'turnover' ? '换手' : '事件'}
                </button>
              ))}
              <span>2026-10 · 账户 A B F</span>
            </span>
          }
          onSelect={setPicked}
          onExport={() => {}}
        />
        <output data-gallery-calendar-picked>{picked ? `点了 ${picked}` : ''}</output>
      </div>
      <div className="gal-wide" data-gallery-calendar="year" style={{ maxWidth: 860 }}>
        <CalendarHeatmap
          {...CAL_PROPS}
          days={CAL_DAYS}
          mode="year"
          from={CAL_FROM}
          to={CAL_TO}
          label="示例：一年的每日盈亏"
        />
      </div>
    </>
  )
}
/** 演示用的日内收益（%）：四行各用一个闭式公式生成，一行 48 个点，页上写明是演示。 */
```

## States

- 图表契约（#289）：loading / error / 空（给了 emptyText 时）盖在格子区上，月历照画空格；色例换成共用色标图例：收益视图五档发散（最小 · 0 · 最大，两端是 legend 的字），换手视图五档顺序灰（0 · 一半 · 最大），事件视图不画。格里的数比格宽时不压隔壁格，调用方宜写缩写。
- 默认：开市日按收益着色，休市日灰底写「休」，今天描边。
- 格色：发散色浅档是大多数，深档只给超月内 80 分位的格；全饱和不出现。
- 换手视图：序数色，格从暗到亮。
- 事件视图：格子不着色，每格最多列两条事件文字。
- 没有数据的日子：只有日期与「·」，与持平（中点灰）不同。
- 悬停：tooltip 从 0.8 倍弹到 1，格子的描边与色平滑过渡；reveal 开着时进场格子依次淡入。

## Don't

- 不要用涨跌色填格：涨跌色不上面积，只有月合计的数字用。
- 不要拿颜色深浅读精确值：数在格子右下，颜色只给方向与大概多大。
- 不要做 streak、「连胜」计数。
- 不要传带时区的时间戳：传日历日字符串，休市与否由调用方（交易日历）定。

## Composition

```
CalendarHeatmap
  顶行（toolbar · 月合计 · 表格视图 / 导出 / 全屏）
  月历 div[role=grid]（周标 · 每天一个 button：日期 · 数值 · 事件点）或 年视图 svg
  LCD tooltip · 读数行（aria-live）· 色例
```

## Keyboard

- `← →`：前后一天；没选中时先落到最后一天
- `↑ ↓`：前后一周
- `Home / End`：区间第一天 / 最后一天
- `Enter`：触发 onSelect
- `Esc`：清掉选中
