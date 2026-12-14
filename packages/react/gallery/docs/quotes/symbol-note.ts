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
} satisfies DocPage
