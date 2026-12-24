// SPDX-License-Identifier: MIT
// #545 从 Arc（MIT）搬来的三页页数据；接在 registry.ts 的 PAGES 里。
import type { DocPage } from './registry.ts'

export const ARC_TOOLS_PAGES: readonly DocPage[] = [
  {
    id: 'status-dot',
    group: 'readouts',
    cardHeight: 260,
    title: 'StatusDot 状态点',
    summary:
      '连接、策略运行、在线状态的一枚小记号加一段字。五种状态各有自己的形状：实心、横杠、月牙、菱形、空心，不单靠颜色。换状态时形状原地变过去。改自 Arc status-dot（MIT）。',
    exports: ['StatusDot', 'STATUS_DOT_MARKS'],
    propParts: [
      { part: 'StatusDot', note: '其余属性透传给根上的 span；要播报状态变化就传 role="status"。' },
      { part: 'STATUS_DOT_MARKS', note: '五种状态对应的颜色与形状。' },
    ],
    states: [
      'online 绿实心、busy 红底横杠、away 黄月牙、degraded 黄菱形、offline 灰空心。',
      'mark：预设之外的状态自己给颜色与形状。',
      'live：一圈光慢慢外扩，2.8 秒一次；默认关，减少动态效果时不动。',
      'variant="mark"：只画记号，字留给读屏。',
      '字太长就换行，记号对着第一行。',
    ],
    donts: [
      '不要给列表里每一行都开 live，只给最要紧的那一个。',
      '面板上的硬件灯、联动组颜色用 Led；带读数与重取的用 FreshnessBadge。',
    ],
    composition: 'StatusDot\n  span.k-sdot-mark（光圈与形状，aria-hidden）\n  span.k-sdot-label（字，reserve 占宽）',
    keys: [],
  },
  {
    id: 'copy-button',
    group: 'feedback',
    cardHeight: 200,
    title: 'CopyButton 复制按钮',
    summary:
      '复制代码、订单号、直链的按钮。成功时图标画成勾、字换成「已复制」，1.8 秒后复原；失败时换成警示图标。按钮宽度全程不变。改自 Arc copy-button（MIT）。',
    exports: ['CopyButton'],
    propParts: [
      {
        part: 'CopyButton',
        note: '外壳是 Button，写剪贴板用 copyText。onResult 拿到 CopyResult，可以交给 useCopyFeedback。',
      },
    ],
    states: [
      '静止：复制图标加字。',
      '成功（data-copy-state=copied）：绿勾，字换成 labels.copied，读屏播报一次。',
      '失败（data-copy-state=failed）：红色警示图标，字换成 labels.failed。',
      '连着复制：勾重画，重新计时。',
      '禁用：同 Button。',
    ],
    donts: ['复制图片用 copyImage 加 CopyToast。', '一行里有几个图标复制钮时，labels.copy 要写明复制什么。'],
    composition: 'CopyButton\n  Button\n    图标\n    三个词叠在一格\n  span.sr-only[role=status]',
    keys: [['Enter / Space', '复制']],
  },
  {
    id: 'user-menu',
    group: 'overlays',
    cardHeight: 220,
    title: 'UserMenu 用户菜单',
    summary:
      '顶栏头像背后的账户菜单：身份、几个去处、行内开关（主题、在线状态）、退出登录。行内开关选了不收菜单。退出登录返回 Promise 时，菜单等它结束再收。改自 Arc user-menu（MIT）。',
    exports: ['UserMenu'],
    propParts: [
      { part: 'UserMenu', note: '底座是 DropdownMenu、Avatar、Button。快捷键只显示不绑定，绑定用 Hotkeys。' },
    ],
    states: [
      'variant="avatar"：只有头像；"name"：头像、名字、箭头，开着时箭头转 180°。',
      '没有照片或照片加载失败：显示名字的第一个字。',
      '退出中：再按无效；满 300ms 图标换成转圈、字换成 pendingLabel，出了至少留 500ms。中途关掉再打开，退出结束时不会把新开的收掉。',
      '名字、邮箱、标签太长：各自截断，悬停看全文。',
    ],
    donts: [
      '去处别超过四个，更多的放进设置页。',
      '退出失败不会在菜单里说，由调用方另用 Toast 提示。',
      '行内开关每组二到四项，更多的用 DropdownMenu 的二级菜单。',
    ],
    composition:
      'UserMenu\n  DropdownMenuTrigger → Button（Avatar、名字、箭头）\n  DropdownMenuContent\n    身份头\n    DropdownMenuItem × items\n    行内开关 × switches（radiogroup）\n    DropdownMenuItem（退出登录）',
    keys: [
      ['↓ / ↑', '触发钮上：打开并停在第一项 / 最后一项；菜单里：换行，首尾相接，一组开关只停一次'],
      ['← / →', '在开关里换选项，立即生效'],
      ['Home / End', '第一项 / 最后一项'],
      ['字母', '跳到以它开头的项'],
      ['Enter / Space', '选中'],
      ['Esc', '收起，焦点回触发钮'],
    ],
  },
]
