// SPDX-License-Identifier: MIT
// HUD 族（#376 A 半边）的文档页数据：并行批次里不改 registry.ts，主会话合并时把 HUD_PAGES 并进 PAGES、
// pages/hud.tsx 的 HUD_DEMOS 并进 DEMOS，并把 SIDE_NAV_RAIL 的几句接到 side-nav 页的 summary / states / props 上。
// 语法出处：XartLab/design-pipeline examples/arknights-endfield-ui-kit 的 GRAMMAR.md（MIT，同组织，2026-12-10 读），方向样张 direction-previews/dir-1。
import type { DocPage } from './registry'

export const HUD_PAGES: readonly DocPage[] = [
  {
    id: 'lettering',
    group: 'readouts',
    cardHeight: 220,
    title: 'Lettering 几何工业字',
    summary:
      '短拉丁串（`//`、K-03、SIM、KATANA）画成内联 SVG：按笔画骨架算出带斜接与切角的填充轮廓，不用字体文件，填色 currentColor。字形引擎 lib/lettering-engine.ts 移植自 XartLab/design-pipeline 的 lettering.cjs（MIT），默认笔画 0.17、字宽 0.60、切角 0.10（只切左上与右下）、字距 +40/1000 em；单测与原版逐字对账。',
    exports: ['Lettering'],
    propParts: [
      {
        part: 'Lettering',
        note: '其余属性透传给 svg。参数都是相对字高的比例；glyphWidth 就是引擎的 width，chamferMode 是 chamfer_mode。',
      },
    ],
    states: [
      '默认：role=img、aria-label 是原文；svg 宽 = 引擎算出的步进宽（含两侧边距 0.07H，不含最后一个字后的字距），高 = 字高。',
      'decorative：对读屏隐藏（HudTitle 的 `//` 用它）。',
      '有画不出的字符（中文、emoji）：整串回退成普通文字，字号按字高 / 0.72 折算，并 console.warn 一次（同一组字符只一次）。',
      '空串不渲染。',
      '不换行、不缩放：放不下就溢出容器，宽由调用方按 width 留（单测与几何测试守着 svg 宽 = 引擎算出的宽）。',
    ],
    donts: [
      '不拿它排中文或长句：只画 A–Z、0–9 与 // [ ] - . : # % ! ? < > | _ , ; " & € 和空格，小写按大写画。',
      '不当数据字：读数照旧用数字字体，它只做页名前缀、代号、品牌这类装饰性的短串。',
      '字高不小于 9px：再小笔画糊成一团。',
    ],
    composition: 'Lettering（svg role=img）\n  path × 笔画段数',
    keys: [],
  },
  {
    id: 'hud-title',
    group: 'layout',
    cardHeight: 420,
    title: 'HudTitle HUD 页头',
    summary:
      '「终末地左线终端」的页头：右对齐三行——12px 页名带 `//` 前缀（Lettering 画）、28px 600 的标题用 [ ] 包、12px 的 meta 行放连接灯 / 时钟 / 模式 pill。标题是标签的 2.3 倍（语法要求 ≤ 约 3 倍）；页名、括号、meta 用 secondary 字色，标题 primary。',
    exports: ['HudTitle'],
    propParts: [{ part: 'HudTitle', note: '其余属性透传给外层 div；as 换标题层级（默认 h1）。' }],
    states: [
      '三行都给：页名、[ 标题 ]、meta，整块右对齐，右缘贴容器右缘。',
      '没给 page 或 meta：那一行不出，不留空；title 是空串时标题行也不出（不留空 h1 与空括号）。',
      '标题超长：在容器里右对齐换行（text-wrap: balance），] 跟在最后一行末尾；不截断。',
    ],
    donts: [
      '一页只放一个：它是页的标题，不是区块标题。',
      '标题别塞读数或状态：状态放 meta 行，且灯旁边要写词。',
      '不在标题上用强调色：强调色只表选中 / 焦点。',
    ],
    composition:
      'HudTitle（div）\n  页名（p，可选）\n    Lettering「//」（装饰）\n    页名\n  标题（h1 | h2 | h3）\n    [（aria-hidden）\n    标题\n    ]（aria-hidden）\n  meta（div，可选）',
    keys: [],
  },
  {
    id: 'source-line',
    group: 'readouts',
    cardHeight: 300,
    title: 'SourceLine 来源行',
    summary:
      '一行 12px 的来源与口径，字色 body（Graphite 下 ink-200 那一级）。数据过期不清空读数，而是在这一行前面加「● 过期 · 时:分:秒 · 源」：6px 灯用 status-warn 色，字不变色——异常永远带词。',
    exports: ['SourceLine'],
    propParts: [{ part: 'SourceLine', note: '其余属性透传给 p。给了 stale 必须给 labels.stale（包里不带字）。' }],
    states: [
      '平时：只有来源一段。',
      'stale：前面多一段 role=status 的「灯 + 词 · 时刻 · 源」，后来才过期时读屏会读；Date / 毫秒数写本地时分秒，字符串原样，坏日期写 --:--:--。',
      '缺源：不写最后那个「· 源」；不给 children：只有过期那段。',
      '放不下：两段各自换行，长名字在任意处断开，不截断。',
    ],
    donts: [
      '过期时不要把读数清空或换成横线：保留最后的值，由这一行说它旧了。',
      '不要把整行字染成琥珀色：颜色只上灯。',
      '不放操作按钮：重连之类的动作放在页头的 meta 或面板工具条里。',
    ],
    composition:
      'SourceLine（p）\n  过期段（span role=status，可选）\n    灯（aria-hidden）\n    词 · 时刻 · 源\n  来源（span，可选）',
    keys: [],
  },
  {
    id: 'slogan',
    group: 'layout',
    cardHeight: 200,
    title: 'Slogan 宽字距标语',
    summary:
      '页脚那条宽字距的小标语：12px 等宽（DM Mono）、大写、字距 0.6em、secondary 字色，一行放不下直接截掉。纯装饰：aria-hidden、data-deco，一屏只放一条。',
    exports: ['Slogan'],
    propParts: [{ part: 'Slogan', note: '其余属性透传给 p；children 只收字符串。' }],
    states: ['一行：不换行，超出容器的部分截掉（没有省略号）。', '空串：只占一行高，不画东西。'],
    donts: ['不放有用的信息：读屏读不到。', '一屏只放一条。', '不加动效（不滚动、不打字机）。'],
    composition: 'Slogan（p，aria-hidden，data-deco）',
    keys: [],
  },
]

/** side-nav 页要补的几句（主会话接到 registry.ts 里 side-nav 那一页）。 */
export const SIDE_NAV_RAIL = {
  summary:
    'variant="rail"（#376，「终末地左线终端」左导航）：没有轨迹；项可带代号 code（K-03，等宽 12px）；当前项是 --accent 实色块，从容器左缘 0 出血到项右缘、右端 45° 尖角（尖宽 = 半个项高 20px），字换压在强调色上的深色（Graphite 约 6.7:1）；非当前项无底。',
  states: [
    'rail 当前项：--accent 实色块，左缘 = 容器左缘，右端 45° 尖角，字 600、深色（--k-accent-foreground）；焦点环换成同一深色。',
    'rail 非当前项：没有底，字是主字色的 50%，悬停 80%；项高 40、文字左线 20。',
    '代号：12px 等宽，最少 4 个字宽；同组有的项有代号、有的没有时，没有的留同宽空位，标签对齐。',
  ],
  props: [
    { name: 'variant', type: "'default' | 'rail'", desc: 'rail：没有轨迹，当前项是强调色实块出血到左缘、右端尖角。' },
    { name: 'groups[].items[].code', type: 'string', desc: '项前的代号（K-03）；rail 里显示，也参与搜索。' },
  ],
} as const
