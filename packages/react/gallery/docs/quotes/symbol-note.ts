// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 1610,
  id: 'symbol-note',
  group: 'quotes',
  cardHeight: 60,
  title: 'SymbolNote 品种备注',
  summary:
    '挂在品种行或报价头上的便签：有备注时显示一个 18px 的便签图标，悬停 200ms 或 Tab 到图标先看全文，点一下钉住，钉住后点「编辑」改；没有备注而能编辑时是加号图标，点开直接进编辑。编辑是受控的：件只管草稿，点「保存」或 Ctrl / ⌘ + Enter 时把去掉首尾空白的文字交给 onValueChange，存哪由调用方定，存空字符串就是删掉。浮层是平台原生 popover（顶层，不被表格的滚动与 overflow 裁掉），外观是 k-mat-overlay 材质，位置用 CSS 锚点定位。功能参照 TradingView 自选与品种页的备注，只取交互。',
  exports: ['SymbolNote'],
  propParts: [
    {
      part: 'SymbolNote',
      note: 'value 是备注全文（受控，空白算没有）；给了 onValueChange 才能编辑，不给是只读，只读又没有备注时什么都不画；title 是浮层顶上的一行（常写品种代码）。',
    },
    {
      part: 'SymbolNoteLabels',
      note: '图标与浮层的读屏名（note）、没有备注时加号的读屏名（add）、编辑 / 保存 / 取消三个按钮的字、编辑框的占位字；包里不带语言。',
    },
  ],
  states: [
    '有备注：便签图标用次要灰，悬停或浮层开着时变主文字色、垫一层浅灰底。',
    '没有备注、能编辑：加号图标用最淡的灰；放在带 k-row-host 的行里时，行没悬停、没焦点就藏起来。',
    '悬停预览：指针停 200ms 出全文，移开 150ms 收起，指针可以移进浮层看长文；钉住之后移开不收。',
    '钉住：点图标或在图标上按 Enter；点件外、Tab 走出件或按 Esc 收起，没保存的草稿丢掉。',
    '编辑：多行编辑框（4 行，竖向可拖），右下「取消」「保存」；保存后回到全文，存空就关上浮层。',
  ],
  donts: [
    '不要把备注存进包里：值由调用方存，件只交出保存的文字。',
    '不要拿它放提醒或告警：图标不上信号色，不会主动弹出。',
    '浮层里的点击与按键不会冒泡到宿主行，不要靠它们触发行上的动作。',
  ],
  composition:
    'SymbolNote span\n  button（便签图标 · aria-haspopup=dialog · aria-expanded）\n  div popover=manual role=dialog（k-mat-overlay）\n    div（title，可选）\n    p（全文）· Button（编辑）\n    或 Textarea · Button（取消）· Button（保存）',
  keys: [
    ['Tab', '聚焦图标时出预览；再 Tab 进浮层（焦点进来即钉住）'],
    ['Enter / 空格', '钉住或收起浮层'],
    ['Ctrl / ⌘ + Enter', '编辑框里保存'],
    ['Esc', '编辑时放弃草稿；不在编辑时收起浮层，焦点回到图标'],
  ],
  guidance: {
    aliases: ['Symbol note', 'Notes', 'Sticky note', 'Annotation', 'Memo'],
    use: [
      '自选行、报价表行、报价头上标「这只品种我写过备注」；有备注才出图标，图标 18px、图形 13px。',
      '悬停 200ms 出全文，移开 150ms 收起；指针可以移进浮层看长文（WCAG 1.4.13 可悬停）。',
      '点图标钉住；钉住后点「编辑」改，Ctrl / ⌘ + Enter 或「保存」交出去掉首尾空白的文字，调用方自己存；存空就是删。',
      '没有备注、又给了 onValueChange 时出淡灰加号，点开直接进编辑；行加 k-row-host 后加号只在行悬停或行内有焦点时出现。',
      '浮层用 popover="manual"：悬停预览不会把别处钉着、正在编辑的备注关掉；点件外、Tab 走出件、按 Esc 由件自己收。',
      '浮层宽 280px、最高 320px（超出自己滚），贴在图标右侧 6px、顶边对齐，放不下就翻到左侧或往上（CSS 锚点定位）；不放在图标下方：图标排成一列时（放在定宽的代码列后）不盖住下面几行的图标，指针能顺着一列往下走。不支持锚点定位的浏览器按图标位置摆一次。',
      '浮层里的点击与按键不冒泡到宿主行：点图标不会选中行，在编辑框里打空格、方向键不会触发行的快捷键。',
    ],
    avoid: [
      '不要用它放提醒或告警：图标不上信号色，也不会主动弹出；告警用 toast 或 status-icon。',
      '一两个字的说明用 tooltip，不要做成备注。',
      '要整页记笔记用 textarea 或编辑器，不要把长文塞进行内浮层。',
    ],
    a11y: [
      '图标是 button：读屏名取 labels.note（没有备注时取 labels.add），带 aria-haspopup=dialog、aria-expanded 与指向浮层的 aria-controls。',
      '浮层 role=dialog（非模态），读屏名取 labels.note；它紧跟在图标后面，Tab 下一步就进浮层，焦点进来即钉住。',
      '打开不抢焦点：悬停与聚焦预览都不移动焦点（WCAG 3.2.1）；点「编辑」焦点进编辑框、光标在末尾，保存或取消后焦点回「编辑」，关上时焦点在浮层里就回到图标。',
      'Esc：编辑时只放弃草稿；不在编辑时收起浮层（WCAG 1.4.13 可关闭）。',
      '键盘 Tab 到图标（focus-visible）也出预览，鼠标点击不算。',
    ],
  },
} satisfies DocPage
