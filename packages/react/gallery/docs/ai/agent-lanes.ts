// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 2400,
  id: 'agent-lanes',
  group: 'ai',
  cardHeight: 260,
  title: 'AgentLanes 多 Agent 泳道',
  summary:
    '几个 Agent 并行时，每个 Agent 一条泳道：左边头像缩写、名字、模型与标签（空闲 / 要你），右边最近 span 毫秒的时间轴上画它的任务块（完成中性、在跑斜纹、等人 warn、失败 danger），没结束的长到 now。一个 Agent 交给另一个时，从交出那一块的结束处画一道竖线到接手的泳道。点块或 Enter 打开：等人的块弹出问题与「批准」「拒绝」（焦点先到批准），别的块写做了什么、用了哪些工具、交给谁，给了 onOpen 有「打开」。头上写几个块等人（读屏会播）。件不走钟：now 由调用方给。批准与拒绝只回调人的决定；不给回调时件自己改块的状态（批准接着跑、拒绝算失败），只为文档站演示。功能参照 affectUI 的 Agent Lanes（affectui.com/components/agent-lanes，2026-11-23 读；Pro 件，页上没写许可证：只读说明、实现原创，不装它的 registry）。演示数据是示例。',
  exports: ['AgentLanes', 'agentTag', 'blockSpan', 'handoffLinks'],
  propParts: [
    { part: 'AgentLanes', note: '窗口默认 30 分钟；时间写法由 formatTime 给。' },
    { part: 'blockSpan', note: '纯函数：块在窗口里的位置，窗口外是 null。' },
    { part: 'agentTag', note: '纯函数：泳道的标签（要你 / 在忙 / 空闲）。' },
    { part: 'handoffLinks', note: '纯函数：交接线的位置与起止泳道。' },
  ],
  states: [
    '完成：中性实心块。在跑：斜纹块，长到 now。',
    '等人：warn 色块，泳道标签写「要你」，头上计数。',
    '失败：danger 色块。',
    '空闲：这个 Agent 没有在跑也没有等人，泳道标签写 idle。',
    '窄于 520px：名字列只留头像。',
  ],
  donts: [
    '不要拿它排将来的任务：它只看最近的窗口，排程用 ScheduledRuns。',
    '不要拿它看一次运行的步骤：用 PlanVsActual 或 AiTaskList。',
    '不要拿它看一个 Agent 分给很多 worker：用 FanOutGrid。',
  ],
  composition:
    'AgentLanes\n  头（标题 · 等人计数 status）\n  轴（起 · 中 · now）\n  每条泳道（头像 · 名字与模型 · 标签 · ul 块：Popover 触发按钮）\n  交接线 svg',
  keys: [
    ['Tab', '一条泳道一条泳道地走每个块'],
    ['Enter / Space', '打开这个块；等人的块弹出批准 / 拒绝'],
    ['Esc', '关上弹层，焦点回到块'],
  ],
  guidance: {
    aliases: ['Agent Lanes', 'Multi-agent timeline', 'Swimlanes', '多 Agent 泳道', '泳道'],
    use: ['几个 Agent 并行，要看谁在忙、谁空着、谁在等人、活从谁交给了谁。'],
    avoid: ['排将来的任务用 ScheduledRuns。', '一个 Agent 分给很多 worker 用 FanOutGrid。'],
    a11y: [
      '每条泳道是以 Agent 名命名的列表；每个块是按钮，读 Agent、任务、状态与起止。',
      '等人的块弹出带名字的对话框，焦点先到批准；Esc 关上回到块。',
      '交接线对读屏隐藏，交给谁写在块的详情里；等人的个数在 aria-live 里播报。',
    ],
  },
} satisfies DocPage
