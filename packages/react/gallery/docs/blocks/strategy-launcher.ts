// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 2030,
  id: 'strategy-launcher',
  group: 'blocks',
  cardHeight: 420,
  title: 'StrategyLauncher 策略入口',
  summary:
    '一列策略与工具的入口卡（照 OKX 永续页的「工具」组件，2026-11-26 实测）：顶上一条可关的风险提示（文字由调用方给，点关闭钮收起并回调），下面每张卡是图标、名字、可选的「新」角标、标签串（默认用「 / 」连成一行，tagStyle="chips" 画成小标签）、右箭头。点卡回调 onOpen(id)。件只列入口，入口指向什么（下单策略、运行中心、信号）由宿主定，包里不带任何策略。',
  exports: ['StrategyLauncher'],
  propParts: [
    {
      part: 'StrategyLauncher',
      note: 'entries 是 { id, name, icon?, isNew?, tags? }[]；labels 必填：整件的读屏名、关闭钮的读屏名、角标文字。notice 不给就没有提示条。',
    },
  ],
  states: [
    '有 notice：顶上一条 warn 语气的提示条，右上角关闭钮；关了就不再画（件内记住，同时回调 onNoticeDismiss）。',
    '卡悬停：底色提亮、箭头变主文字色；键盘聚焦画内缩焦点环。',
    '带 isNew：名字后面一个 ok 语气的小角标。',
    '没有 icon 的卡：不留图标位，文字顶到左边。',
  ],
  donts: [
    '不要把风险提示写在卡里：它在整列顶上，关掉以后不再回来。',
    '不要每张卡写超过四个标签：一行放不下就是写多了。',
    '不要在包里放策略名单：入口全由宿主传。',
  ],
  composition:
    'StrategyLauncher section[aria-label]\n  Alert（warn，role=note）：图标 · 说明 · 关闭钮\n  ul > li > button 卡：图标块 · 名字 + 角标 · 标签串 | 右箭头',
  keys: [
    ['Tab', '关闭钮、各张卡，依次走'],
    ['Enter / 空格', '打开聚焦的卡；在关闭钮上收起提示'],
  ],
  guidance: {
    aliases: ['Tools panel', 'Strategy list', 'Launcher', 'Entry cards', '工具', '策略入口', '入口卡'],
    use: [
      '给一个格子放「去做某件事」的入口：下单策略、运行中心、信号；点了跳到哪由宿主定，件只回调 onOpen(id)。',
      '风险提示放在整列顶上、可关；文字由宿主按监管与产品写，关闭后宿主自己决定下次还出不出（件内只记本次）。',
      '一张卡：图标块 32、名字 13px w500、标签 12px 次要色；标签三四个，一行写完，默认用「 / 」连。',
      '「新」角标只给上线不久的入口，一次不超过一张；文字走 labels.new。',
      '入口不超过八张；再多就要分组或搜索，别把这件拉成菜单。',
    ],
    avoid: [
      '要在列表里直接操作（启停、改参数）用 ScheduledRuns 或 DataGrid；入口卡只是跳转。',
      '入口是一个动作且不需要说明时用按钮或 Toolbar。',
    ],
    a11y: [
      '整件是 section，读屏名取 labels.region；卡是 ul > li 里的原生 button，Tab 逐张走，Enter / 空格打开。',
      '卡的读屏名是名字加标签文字（图标与箭头 aria-hidden）；「新」角标是文字，不靠颜色。',
      '风险提示是 role=note（一直在的内容，不是动态弹出）；关闭钮读屏名取 labels.dismiss。',
    ],
  },
} satisfies DocPage
