// SPDX-License-Identifier: MIT
// #484 三件的页数据（分段贡献条、拆解悬停卡、涨平跌三段条）；接在 registry.ts 的 PAGES 里。来自 KATANAview c094a44（同一作者，MIT 收进来）。
import type { DocPage } from './registry.ts'

export const CONTRIBUTION_PAGES: readonly DocPage[] = [
  {
    id: 'contribution-bar',
    group: 'quant',
    cardHeight: 360,
    title: 'ContributionBar 分段贡献条',
    summary:
      '一根横条的全长对应满分，每段长 = 这一项贡献的分 ÷ 满分，段首尾相接，所以条的长度就是总分（#484，来自 KATANAview #2856 龙头分的 6 段拆解）。缺的项（value 为 null，或 NaN、Infinity）不画段、也不占长度，缺什么写在旁边或拆解卡里。段与段之间 1px 用容器底色隔开（画成段左缘内侧的阴影，不占长度：段宽像素比例 = 分值比例）。active 给一段：那段照常，其余淡到 0.35。负贡献不画成段（长度不能是负的），合计后从正贡献的末端往回盖一段 45° 斜纹，实心部分的长度 = 净分；超满分时截在末端（越过的那段截短、后面的不画），右端一道 2px 主文字色竖线（不用告警黄：跟 series-5 黄段分不开）。分类色用 TONE_SAFE_SERIES（蓝、黄、紫、浅灰、青，再多折进「其他」灰）：series-1 橙红、series-3 绿、series-7 玫红会被读成涨跌，series-6 青在 Graphite 离铬绿太近排最后。不加动效：行情表频繁刷新。',
    exports: [
      'ContributionBar',
      'layoutContribution',
      'describeContribution',
      'formatContribution',
      'defaultContributionBarLabels',
      'TONE_SAFE_SERIES',
      'assignToneSafeSeries',
    ],
    propParts: [
      { part: 'ContributionBar' },
      {
        part: 'layoutContribution(parts, max)',
        note: '纯函数：每段的 start / width（0–1）、是否截短，正贡献和、扣分、净分、overflow、斜纹的位置，缺项与不画的项的 key。',
      },
      {
        part: 'describeContribution(label, parts, labels?, format?)',
        note: '纯函数：读屏名——整根的名字接上每一项的「名 分」，缺的念 labels.missing。',
      },
      {
        part: 'TONE_SAFE_SERIES / assignToneSafeSeries(keys)',
        note: '跟涨跌色放在一起时的分类色顺序：series-2、series-5、series-4、--k-content-body-foreground、series-6；第 6 个起折进 series-other。数值与理由见「基础 → 颜色」。',
      },
    ],
    states: [
      '常规：段按 parts 的次序从左往右排，条右边没画到的一截是轨道（--k-container-track-background）。',
      '缺项：不画、不占长；读屏名里念「名缺」（labels.missing）。',
      '全满：段铺满整根；全空（都是 0）：只剩轨道。',
      'active：那段照常，其余 opacity 0.35；不认识的 key 不让谁变淡。',
      '负贡献：斜纹从正贡献末端往回盖，实心部分 = 净分；净分为负时斜纹盖满全部正贡献。',
      '超满分：截在末端，data-overflow，右端 2px 主文字色竖线（左边 1px 缝）。',
      '可交互（给了 onActive）：可聚焦，焦点环 2px 画在条外；读屏名之外还有一个 aria-live 区域念键盘走到的段。',
    ],
    donts: [
      '不要用 series-1、series-3、series-7 给段上色：红涨绿跌、绿涨红跌下都会被读成涨跌。',
      '不要拿它画有正有负、以 0 为中线的量：那是 AttributionBars（零轴条形）。',
      '不要给条加过渡动画：表一刷新整列都会动。',
    ],
    composition:
      'ContributionBar（role="img"，读屏名含各段的数）\n  段 × n（data-key；active / dim）\n  斜纹（负贡献，可选）\n  超满分竖线（可选）\n[aria-live 区域（给了 onActive 时）]',
    keys: [
      ['Tab', '聚焦整根条（onActive(null, 条)）'],
      ['← / → / ↑ / ↓', '到上一段 / 下一段（没选中时 → 落到第一段、← 落到最后一段），每步 onActive(段, 段元素)'],
      ['Home / End', '第一段 / 最后一段'],
      ['Esc', '回到整根（onActive(null, 条)）'],
    ],
  },
  {
    id: 'breakdown-card',
    group: 'quant',
    cardHeight: 420,
    title: 'BreakdownCard 拆解悬停卡',
    summary:
      '一项得分是怎么来的（#484，来自 KATANAview #2856 的 LeaderCard）：标题行左边名字、右边总分与口径；一张「项 / 原值 / 分 / 权重 / 贡献」的小表，行首色块跟贡献条同色，当前段那一行高亮；缺的项整行写调用方给的那句（如「缺，不进分：数据源没有量比」），告警色，色块空心；卡底一行注释。数字列等宽数字、右对齐，项名超过 10em 省略号截断。固定定位、不接指针；给 anchor（一个元素）就自己量、用 placeBreakdownCard 贴着它放（默认下方 8px，放不下翻面，再平移回视窗四边 16px 以内），不给就照 style 的 left / top。数与文字都由调用方算好传进来。',
    exports: ['BreakdownCard', 'placeBreakdownCard'],
    propParts: [
      { part: 'BreakdownCard' },
      {
        part: 'placeBreakdownCard(anchor, size, viewport, side?)',
        note: '纯函数：锚点矩形（视窗坐标）、卡的宽高、视窗宽高 → { left, top, side }；规则同 lib/overlay-room（16px 边距、8px 间距、先翻面再平移）。',
      },
    ],
    states: [
      '常规：每行「色块 项名 | 原值 分 权重 贡献」。',
      '当前段：data-state="active" 那一行底色 --k-selectable-background-selected，字换主文字色。',
      '缺项：原因跨四个数字列，告警色；色块空心；项名不压暗（对比度要 ≥ 4.5）。',
      '贴着锚点：data-side 写最后放在哪一侧（bottom / top / left / right）。',
    ],
    donts: [
      '不要在卡里放可点的东西：它不接指针、跟着指针换内容。',
      '不要在包外再拼「缺，不进分：」前缀之外的格式化：原值、分、权重都由调用方写好，卡只负责对齐。',
      '放在有 transform 或 overflow 裁切的容器里时，用 createPortal 挂到 body：固定定位会被它们带偏。',
    ],
    composition:
      'BreakdownCard（role="tooltip"）\n  标题行（名字 · 总分与口径）\n  表（表头：原值 / 分 / 权重 / 贡献）\n    行 × n（色块 项名 | 四个数，或缺的原因）\n  注释（可选）',
    keys: [],
  },
  {
    id: 'up-flat-down-bar',
    group: 'quotes',
    cardHeight: 220,
    title: 'UpFlatDownBar 涨平跌三段条',
    summary:
      '一根 4px 高、2px 圆角的细条，从左到右按家数占比画涨、平、跌（#484，来自 KATANAview #2856 两榜每行的上涨占比条）。涨跌两段用 --k-tone-up / down-foreground，跟着 data-updown 换红绿；平盘是中性的 --k-tone-flat-foreground；轨道 --k-container-track-background。三个数都是 0（全部停牌）只画空轨道。默认 role="img"，读屏名念三个数与整数占比（最大余数法，三项加起来正好 100），文字由 labels 写；旁边已经写了数时给 decorative。',
    exports: ['UpFlatDownBar', 'upFlatDownShares', 'defaultUpFlatDownBarLabels'],
    propParts: [
      { part: 'UpFlatDownBar' },
      {
        part: 'upFlatDownShares(counts)',
        note: '纯函数：三个整数百分比，加起来 100（最大余数法）；总数为 0 时都是 0。负数、NaN 当 0。',
      },
    ],
    states: [
      '常规：涨、平、跌三段按占比；某项是 0 就不画那段。',
      '全 0：data-empty，只剩轨道。',
      '红涨绿跌 / 绿涨红跌：外层 data-updown 一换，涨跌两段的颜色互换，平盘不变。',
    ],
    donts: [
      '不要拿它画涨跌幅分布：那是 DistributionBars（分档柱）。',
      '不要自己写红绿色值：颜色跟 data-updown 走，写死了 A 股与美股就会有一边错。',
    ],
    composition: 'UpFlatDownBar（role="img"）\n  涨段 · 平段 · 跌段（各自按占比的宽度）',
    keys: [],
  },
]
