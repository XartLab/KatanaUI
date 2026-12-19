// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 2460,
  id: 'agent-fleet',
  group: 'ai',
  cardHeight: 400,
  title: 'AgentFleet Agent 总览',
  summary:
    '几个主 Agent 同时跑（盘后研究、风控巡检、回补数据），左边一列主卡：状态环（子 Agent 做完的占比）、一句说明（调用方由合计写）、任务、整个分支的花费与耗时。点主卡在右边打开它的子 Agent 树，再点收起（open 受控或 defaultOpen，缺省打开第一个）；窄于 640px 树落到那张卡下面、把下面的卡往下推。头一行合计整个 Agent 群（读屏会播）。打开的树就是 AgentTree 的树：卡、键盘、要你与失败的小窗都一样。件不取时间；回答只回调人的决定。主卡本身是展开钮，钮里不再放「回答」快捷钮，回答在树里。功能参照 affectUI 的 Agent Fleet（affectui.com/components/agent-fleet，2026-11-23 读；Pro 件，页上没写许可证：只读说明、实现原创，不装它的 registry）。演示数据是示例。',
  exports: ['AgentFleet'],
  propParts: [
    { part: 'AgentFleet', note: '主 Agent 与子 Agent 用 AgentTree 同一个 RunAgent 类型；ring 收到子孙的合计。' },
  ],
  states: [
    '打开：主卡焦点色边与选中底色，aria-expanded 为真，右边是它的树。',
    '环：按主 Agent 的状态着色（在跑强调色、要你 warn、失败 danger、做完 ok），弧长是做完的占比。',
    '排队、停了：主卡 55%。',
    '没有子 Agent：打开后写 noSubAgents。',
    '窄于 640px：一列，树在打开的那张卡下面。',
  ],
  donts: [
    '不要拿它看一次编排的整棵树：用 AgentTree。',
    '不要拿它看时间上的先后：用 AgentLanes。',
    '不要拿它分派任务：它只看，不派。',
  ],
  composition:
    'AgentFleet\n  头（标题 · 合计 status）\n  group\n    button 主卡（环 · 名字 · 模型 · 状态 · 说明 · 工具 · 任务 · 花费 · 耗时）\n    region 打开的树（AgentTree 的树）',
  keys: [
    ['Tab', '进主卡（一个停点），再到打开的树'],
    ['↑ ↓', '上一个 / 下一个主 Agent'],
    ['Home / End', '第一个 / 最后一个主 Agent'],
    ['Enter / Space', '打开或收起这个主 Agent 的树'],
    ['树里', '同 AgentTree'],
  ],
  guidance: {
    aliases: ['Agent Fleet', 'Agent overview', 'Multi-agent dashboard', 'Agent 总览', 'Agent 群'],
    use: [
      '同时有几个主 Agent 在跑（研究、风控、回补），要一眼看出哪个要你、哪个失败。',
      '点开一个主 Agent 看它的子 Agent；回答在树里，接 onResolve。',
    ],
    avoid: ['只有一次编排用 AgentTree。', '看时间先后用 AgentLanes。'],
    a11y: [
      '主卡是带 aria-expanded 与 aria-controls 的按钮，指向打开的那棵树；方向键在主卡间走。',
      '环对读屏隐藏，旁边那句说明写成字。',
      '打开的树是带名字的 region，里面同 AgentTree；合计在 aria-live 里播报。',
    ],
  },
} satisfies DocPage
