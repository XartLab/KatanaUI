// SPDX-License-Identifier: MIT
// #484 三件的「怎么用 / 无障碍」：分段贡献条、拆解悬停卡、涨平跌三段条（来自 KATANAview c094a44，同一作者以 MIT 收进来）。
// 设计决定（数值与做法）写在这里与 contribution-pages.ts 的 states 里；分类色的取色顺序另写在「基础 → 颜色」页。
import type { GuidanceMap } from './types'

const contribution: GuidanceMap = {
  'contribution-bar': {
    aliases: ['贡献条', '因子拆解条', '分项得分条', 'Contribution bar', 'Stacked score bar', 'Factor breakdown'],
    use: [
      '一个总分由几项加起来、想一眼看出每项占了多少：龙头分、综合评分、因子打分。满分给 max，每段长 = 贡献 ÷ 满分。',
      '缺的项给 null：不画、不占长，条的长度就是实际总分；缺什么写在拆解卡里（BreakdownCard 的 missing），不要拿 0 顶替缺。',
      '颜色用 assignToneSafeSeries(全部项的 key)：蓝 series-2、黄 series-5、紫 series-4、浅灰 --k-content-body-foreground、青 series-6，第 6 个起折进「其他」深灰。传完整的项列表，缺了某项其余的颜色也不变。',
      '负贡献（扣分项）：不画成段，从正贡献末端往回盖斜纹（-45°，2px 底色条纹、4px 一周期），实心部分的长度就是净分；拆解卡里照写负数。这样条的实心长度始终 = 净分，跟没有扣分时的读法一致。',
      '超满分：截在末端（越过的那一段截短，后面的不画），右端 2px 主文字色竖线（不用告警黄：压在 series-5 黄段上看不见）；满分口径错了要在上游修，竖线只是提醒。',
      '段间 1px 缝用容器底色（--k-cb-gap，默认 --k-container-primary-background）；条放在别的底上（卡片、浮层）时在外层改这个变量，不然缝的颜色跟底对不上。',
      '要悬停看明细：给 onActive，把 key 写回 active，把 target 传给 BreakdownCard 的 anchor（挂到 body 上），见本页「悬停联动」。',
    ],
    avoid: [
      '有正有负、要以 0 为中线比的（盈亏归因）用 AttributionBars。',
      '只有两三项且要看精确数时，直接写数比画条清楚。',
      '不要用 series-1 橙红、series-3 绿、series-7 玫红：在红涨绿跌、绿涨红跌下都会被读成涨跌。',
    ],
    a11y: [
      'role="img"，读屏名 = label 接上每一项的「名 分」（缺的念 labels.missing），不只念整根的名字。',
      '给了 onActive 才可聚焦（tabIndex 0）：← → 在段间走、Home / End 到头尾、Esc 回到整根；走到的段写进 aria-live="polite" 的区域，读屏随键念「名 分」。指针不写这个区域，免得读屏跟着鼠标念。',
      '焦点环 2px（--k-focused-*）画在条外 2px：条只有 8px 高，画在里面看不见。',
      '颜色不是唯一的信息：段的名与分在读屏名与拆解卡里都有。',
    ],
  },
  'breakdown-card': {
    aliases: ['拆解卡', '得分明细', '悬停明细', 'Breakdown card', 'Score breakdown tooltip', 'LeaderCard'],
    use: [
      '跟 ContributionBar 配对：指到一段，卡里对应那一行高亮（active 用同一个 key）。',
      '数与文字都由调用方格式化好：原值怎么写（9.98%、42.6 亿、3 连板）、分、权重、贡献，卡只负责对齐（数字列等宽数字、右对齐）。负数写减号 −（U+2212）：等宽数字里连字符 - 比数字窄一截，看着像「- 3.2」。',
      '卡宽至少 240px、跟着内容走，最宽到视窗减 32px：表（项名截在 10em，数字不截）、标题（名字截在 14em）、缺项原因（一行最多 18em）、注释（一行最多 26em）谁宽听谁的。',
      '缺的项给 missing 一整句（如「缺，不进分：数据源没有量比」），整行跨四列、告警色；色块空心，跟条上「没有这一段」对得上。',
      '位置：给 anchor（条或段的元素）卡自己贴着放并避开视窗四边；要自己放就用 placeBreakdownCard 算 left / top 写进 style。挂到 body 上（createPortal），避开 transform 与 overflow 裁切。',
    ],
    avoid: [
      '图表上跟着十字光标走的读数用 LcdTooltip（chart-kit）：那是「标签 · 值」两列。',
      '要能点、能选文字的明细用 Popover 或 HoverCard：这张卡不接指针。',
    ],
    a11y: [
      'role="tooltip"；给 id，在条上写 aria-describedby 指向它，读屏在念条之后再念明细。',
      '表头是 th scope="col"，每行的项名是 th scope="row"，读屏按格念「项 · 列名 · 值」。',
      '项名超过 10em 省略号截断只是看的：读屏念全名。',
    ],
  },
  'up-flat-down-bar': {
    aliases: ['涨跌平占比', '上涨占比条', '涨跌家数条', 'Advance decline bar', 'Breadth bar'],
    use: [
      '板块、指数的涨跌家数占比：一行一根，放在名字与数旁边。',
      '涨跌色跟 data-updown 走：A 股区域在外层写 data-updown="cn"（红涨绿跌），件里不写颜色。',
      '全部停牌（三个数都是 0）照样放：只剩空轨道，不报错、不除以 0。',
    ],
    avoid: ['要看涨跌幅的分档分布用 DistributionBars；要看涨跌家数随时间变用 IntradaySeries。'],
    a11y: [
      '默认 role="img"，读屏名念三个数与整数占比（最大余数法，加起来正好 100）；label 放在最前（labels.named 拼）。',
      '旁边已经写了涨跌家数时传 variant="decorative"（aria-hidden），不让读屏念两遍。',
      '颜色不是唯一的信息：涨平跌的次序固定（左涨、中平、右跌），读屏名里有数。',
    ],
  },
}

export default contribution
