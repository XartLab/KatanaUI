// SPDX-License-Identifier: MIT
// #469 带出处的数字卡的「怎么用 / 无障碍」（搬自 KATANAview #2854，同一作者以 MIT 收进来）。数值与做法也写在 sourced-number-pages.ts 的 states 里。
import type { GuidanceMap } from './types'

const sourcedNumber: GuidanceMap = {
  'sourced-number-card': {
    aliases: ['数字出处卡', '财务悬停卡', '口径说明', 'Sourced number', 'Data provenance tooltip', 'Number hover card'],
    use: [
      '表格里一个数要说清楚「哪来的」：报告期、公告日、单位、口径；空值要说为什么空（亏损股的市盈率、停牌、非 A 股没有这一项）。',
      '一张表共用一张卡：Popover 受控，PopoverAnchor 包住当前格里的字，换格只换卡里的内容；悬停 300ms 出、离开 150ms 收、已开着时换格立刻换（KATANAview 自选表的数）。',
      '弹层写 variant="bare" material="solid" className="k-mat-overlay"：bare 不带宽与内边（卡自己定宽 360），material="solid" 是不透的实色底，k-mat-overlay 给边、圆角、阴影。',
      '入场时长不用设：装着这张卡的弹层自动换成 --dur-hover（120ms）。',
      '值由调用方格式化：负数写 −（U+2212），缺值写「—」；带方向的值（涨跌幅）给 tone，颜色跟外层 data-updown（cn 红涨绿跌、intl 绿涨红跌），别的值不给 tone。',
      '口径很长就在 rows 的值里写 \\n 分行，一行一个意思；名一栏最宽 10em，过长的名在栏里折行。',
      '卡底的 footer 写键盘怎么用：键盘打开时写「← → 换列 · ↑ ↓ 换行 · Esc 关」，指针打开时写怎么用键盘打开。',
    ],
    avoid: [
      '图表上跟着十字光标走的读数用 LcdTooltip（chart-kit）。',
      '一项得分由几项拆开的明细表用 BreakdownCard。',
      '数据源还新不新鲜用 FreshnessBadge。',
      '要能点、能选的内容用 Popover 的 panel 皮或 HoverCard，不用这张卡。',
    ],
    a11y: [
      '名与值都是 dl / dt / dd：头一行是一对（名字 · 值），下面每行一对，读屏按「名 值」成对念。',
      '弹层写 role="tooltip"，卡给 id，当前格写 aria-describedby 指向它；焦点留在格上（onOpenAutoFocus 里 preventDefault），读屏念完格再念卡。',
      '字对卡底的对比度两主题下都 ≥ 4.5（名、行名、补充、卡底小字用正文色，值是主文字色或涨跌色；browser 测试逐段量，两种涨跌约定都量）。',
      '涨跌不只靠颜色：值本身带正负号。',
      '卡不接焦点、不放能点的东西：Esc 由调用方收卡，方向键由调用方换格。',
    ],
  },
}

export default sourcedNumber
