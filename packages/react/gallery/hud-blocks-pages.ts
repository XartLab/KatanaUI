// SPDX-License-Identifier: MIT
// HUD 组件族 B（#376）的五页文档数据。并行批次里 worker 不改 registry.ts：主会话合并时把 HUD_BLOCKS_PAGES 摊进 PAGES（runner-board、hud-readout、
// narrative-lede、sidenotes 放 blocks 组，breadth-strip 放 cn 组），同时登记出口，（合并后改名为 gallery/hud-blocks-pages.ts，与 hud-pages.ts 并列）。属性表由 pnpm docs:props 从 JSDoc 生成（propParts）。
import type { DocPage } from './registry.ts'

export const HUD_BLOCKS_PAGES: readonly DocPage[] = [
  {
    id: 'runner-board',
    group: 'blocks',
    cardHeight: 340,
    title: 'RunnerBoard 策略运行板',
    summary:
      '日常 HUD（终末地左线终端语法）里一屏看清谁在跑：一行一个策略——编号、名、灯 + 固定词（运行 / 暂停 / 越限 / 待命）+ 原因、同一时间轴的迷你线、盈亏与百分比、行底容量条。强调色只表焦点，越限另有危险色标记。',
    exports: ['RunnerBoard', 'RUNNER_STATES', 'RUNNER_ROW_HEIGHT'],
    propParts: [{ part: 'RunnerBoard', note: '行的字段见 RunnerRow；文字全在 labels。' }],
    states: [
      '运行：绿灯 + 正文色的词；暂停：熄灯；待命：空心灯，原因写启动时间；越限：红灯、词与原因危险色、左侧 2px 危险色标记、迷你线与容量条危险色。',
      '焦点行：左边 2px 强调色条（inset 阴影，不推内容）；悬停底色 selectable-hover。',
      '没有序列：迷你线位置写 labels.noSeries，盈亏写「—」；没有行：写 labels.empty。',
      '四种状态行高都是 56px；给 height 时虚拟滚动。',
    ],
    donts: ['不要用强调色表达状态或涨跌。', '不要省掉状态词只留灯。'],
    composition:
      'RunnerBoard（listbox | list）\n  每行（option | listitem，56px）：越限标记 · 编号 · 名 + 上标 / 灯 + 词 + 原因 · 迷你线（基准虚线）· 盈亏 / 百分比 · 容量条（meter）',
    keys: [
      ['↑ / ↓', '上一行 / 下一行（给了 onFocusChange）'],
      ['Home / End', '第一行 / 最后一行'],
      ['PageUp / PageDown', '翻一屏'],
    ],
  },
  {
    id: 'hud-readout',
    group: 'blocks',
    cardHeight: 360,
    title: 'HudReadout 读数组',
    summary:
      '一组「标签 / 值 / 涨跌」读数：值比标签大两档以上（lg 28px 窄体），列宽按 reserve 预留、值变位数不挪列；值有 renderValue 槽换显示字体。',
    exports: ['HudReadout'],
    propParts: [{ part: 'HudReadout', note: '每个读数的字段见 HudReadoutItem。' }],
    states: [
      '默认：值主前景色，涨跌按正负上涨跌色，零是次要色。',
      '值变了：原地换字，方向底色闪一次 240ms。',
      '取不到：值或涨跌写「—」。',
    ],
    donts: ['不要不给 reserve 就放会跳位数的值：列会挪。'],
    composition: 'HudReadout（dl）\n  每个读数（div）：dt 标签 · dd 值（占位层 + 值）· dd 涨跌（占位层 + 涨跌）',
    keys: [],
  },
  {
    id: 'breadth-strip',
    group: 'cn',
    cardHeight: 180,
    title: 'BreadthStrip 市场宽度条',
    summary: 'A 股 HUD 的一行市场宽度：涨 / 跌家数、涨停 / 跌停、停牌 · 成交额，可选涨平跌比例条；文字全由 labels。',
    exports: ['BreadthStrip'],
    propParts: [{ part: 'BreadthStrip' }],
    states: ['默认：三组读数。', 'bar：数下面 2px 比例条。', '取不到：写「—」次要色，比例条不画。'],
    donts: ['不要在件里写死红涨绿跌：跟根上的 data-updown 走。'],
    composition: 'BreadthStrip（role=img）\n  三组：标签 · 数\n  比例条（可选）',
    keys: [],
  },
  {
    id: 'narrative-lede',
    group: 'blocks',
    cardHeight: 300,
    title: 'NarrativeLede 一句话导语',
    summary:
      '研读复盘（Tufte 小多图纸面语法）开头那句话：调用方给片段（文字 / 数值 / 字高迷你线 / 上标注号），件负责衬线排版；颜色只上数字与异常。',
    exports: ['NarrativeLede'],
    propParts: [{ part: 'NarrativeLede', note: '片段的写法见 LedeSegment。' }],
    states: ['默认：衬线 20px / 1.75。', 'serif={false}：无衬线正文栈。'],
    donts: ['不要用 warn 色调的小字：Paper 下不到 4.5:1，改用上标链到旁注。'],
    composition: 'NarrativeLede（p）\n  文字 · 数值（span）· 迷你线（role=img）· 上标（SidenoteRef）',
    keys: [],
  },
  {
    id: 'sidenotes',
    group: 'blocks',
    cardHeight: 300,
    title: 'Sidenotes 编号旁注',
    summary:
      '正文旁边的一列编号短注：编号、时间、正文、级别灯（warn / danger 带词）；与 NarrativeLede、RunnerBoard、HudReadout 的上标用同一个 id 互链。',
    exports: ['Sidenotes', 'SidenoteRef'],
    propParts: [{ part: 'Sidenotes' }, { part: 'SidenoteRef', note: '正文里的上标注号。' }],
    states: ['默认：编号 · 灯 + 词 · 时间 / 正文。', '从上标跳过来：注上 2px 焦点线。', '没有注：写 labels.empty。'],
    donts: ['不要让两个注用同一个 id。'],
    composition: 'Sidenotes（section）\n  标题（可选）\n  ol：每条 li#id：编号 · 灯 + 词 + 时间 · 正文',
    keys: [['Enter（在上标上）', '跳到对应的注，焦点落在注上']],
  },
]
