// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 2040,
  id: 'floating-window',
  group: 'blocks',
  cardHeight: 300,
  title: 'FloatingWindow 悬浮窗',
  summary:
    '把任意子树放进一个置顶的小窗（照 OKX 下单面板的「在悬浮窗中交易」，2026-11-26 实测）：浏览器有 Document Picture-in-Picture（Chrome / Edge 116+）时开真窗口，开窗时复制当前文档的样式表、根元素的 data-theme 与正文底色字色；没有时退成页内可拖的浮层（popover 顶层，标题栏拖动或方向键移动，关闭钮与 Esc 关）。受控：open 与 onClose，配 useFloatingWindow。子树始终渲染进同一个 host 元素、换窗只搬这个元素，所以输入的半截字、滚动位置、组件状态都不丢；关窗回到原处。',
  exports: ['FloatingWindow', 'useFloatingWindow', 'isFloatingWindowSupported'],
  propParts: [
    {
      part: 'FloatingWindow',
      note: 'open 受控，用户关窗时回调 onClose，宿主再把 open 设回 false。placeholder 画在原位（窗开着时）。width / height 只在开窗那一刻读。inPageOnly 强制只用页内浮层。',
    },
    {
      part: 'useFloatingWindow(initialOpen?)',
      symbol: 'useFloatingWindow',
      note: '返回 { open, supported, show, hide, toggle, props }；props 直接展开到 FloatingWindow 上。',
    },
    {
      part: 'isFloatingWindowSupported()',
      symbol: 'isFloatingWindowSupported',
      note: '浏览器现在能不能开真 PiP 窗（每次调用时现读）。',
    },
  ],
  states: [
    '关着：子树在原处，不画占位。',
    '开着、浏览器有 PiP：先在原处，窗一开成功就搬进小窗，原位画 placeholder。',
    '开着、没有 PiP（或开窗被拒：没有刚操作过、已有一个窗）：搬进页内浮层，默认贴右下角 16px，拖过之后用 left / top。',
    '用户关 PiP 窗、点浮层的关闭钮或在浮层里按 Esc：回调 onClose；宿主设回 open=false，子树回到原处，状态还在。',
    '主文档切主题：PiP 窗的 data-theme 等根属性跟着同步。',
  ],
  donts: [
    '不要用 key 或条件渲染在窗内外各放一份：子树只传一份，件自己搬 DOM，状态才不丢。',
    '不要在没有用户操作的时候把 open 设成 true：PiP 要用户刚点过，否则被拒、退到页内浮层。',
    '开窗之后新加的样式表（懒加载的 CSS）不会跟过去；要用到的样式先在开窗前载入。',
  ],
  composition:
    'FloatingWindow\n  slot（关着时子树的家）· placeholder（窗开着时）\n  页内浮层（popover=manual，role=dialog）：标题栏把手 button · 关闭钮 · 内容区\n  host（子树的容器，在 slot、浮层内容区、PiP 窗 body 之间被搬动）',
  keys: [
    ['Tab', '到页内浮层的标题栏把手、关闭钮与子树里的控件'],
    ['← ↑ → ↓', '焦点在标题栏把手上，移动页内浮层 8px；按住 Shift 32px'],
    ['Esc', '焦点在页内浮层里，关窗（onClose）'],
  ],
  guidance: {
    aliases: ['Popout', 'Picture-in-picture', 'PiP', 'Detach panel', 'Pop out', '悬浮窗', '浮窗', '独立窗口'],
    use: [
      '让用户离开当前页面还能继续操作：下单面板、盘口、成交（OKX：「在悬浮窗中交易」，无需离开当前网页即可下单并追踪仓位）；放进 PanelTabs 的 actions，浮窗钮在设置钮右边。',
      '真小窗用 Document Picture-in-Picture（Chrome / Edge 116+）：置顶、能拖到别的应用上方；Firefox 与 Safari 没有，自动退成页内浮层，功能一样、只是出不了这个标签页。',
      '开窗要在点击里（用户刚操作过）：把 floating.toggle 直接接到按钮的 onClick；别在定时器或加载完成后开，会被拒、退到页内浮层。',
      '子树只传一份：开窗时件把它的 DOM 搬进小窗，输入框的半截字、滚动位置、组件状态不丢；关窗搬回，原位在窗开着时画 placeholder（一句话加「放回」钮）。用户自己关 PiP 窗时件先搬回内容、再回调 onClose，宿主不接 onClose 内容也不会留在已关的窗里。',
      '默认 380 × 560；窄表单（下单）可以收到 340 宽。页内浮层贴右下角 16px，最大不超出视口 16px。',
      '页内浮层进浏览器顶层（popover），盖在对话框上面，不用设 z-index。',
    ],
    avoid: [
      '要整块区域脱离页面成另一个应用窗口，那是桌面壳的事，不是这件。',
      '只想弹一个说明或表单时用 Popover 或 Dialog；悬浮窗是长期开着、边看别的边操作的。',
      '一页同时开两个悬浮窗：一个页面同时只有一个 PiP 窗，再开新的会关掉旧窗（规范 requestWindow 第 8 步，2026-11-26 读；Chrome 实测待核对），旧窗里的内容自己回原处并回调 onClose；要同时开两块，别用两个悬浮窗，合成一个。',
    ],
    a11y: [
      '页内浮层是 role=dialog（非模态，aria-label 取 title），不锁焦点、不盖住页面其余部分的读屏。',
      '标题栏是一个 button：拖动、方向键移动都在它上面，读屏名取 labels.move（要写明「拖动或方向键」）；位置变化不播报。',
      '关闭钮读屏名取 labels.close；Esc 在浮层里也能关，焦点在内容的输入框上也行（内容自己处理过的 Esc，如下拉，不关）。关窗后焦点回到宿主自己定（通常是开窗按钮）。',
      'PiP 窗是浏览器自己的窗口，它的标题取 title；窗里的控件照常 Tab。',
    ],
  },
} satisfies DocPage
