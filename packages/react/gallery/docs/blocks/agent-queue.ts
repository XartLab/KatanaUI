// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 1350,
  id: 'agent-queue',
  group: 'blocks',
  cardHeight: 440,
  title: 'AgentQueue 任务队列',
  summary:
    '抓取 / 回补任务的队列：四列从左到右是排队（高优先在前）、工位（并发槽，每槽一个在跑的任务，进度条，被限流时 warn 色倒计时）、完成、失败；头上四个数（排队超过 backpressure 变 warn 色），给了回调才有暂停 / 继续与并发步进（− N +）。下面是最近 window 毫秒的积压深度图（从任务记录推出来）与一道背压虚线，旁边写成字的摘要（现在、峰值、平均）。点一个任务或 Enter 钉住详情（排了多久、跑了多久、第几次、错误），里面有「提到最前」「取消」。件不走钟：now 由调用方给。功能参照 affectUI 的 Agent Queue（affectui.com/components/agent-queue，2026-11-23 读；Pro 件，页上没写许可证：只读说明、实现原创，不装它的 registry）；没有任务在区之间滑动的动画，详情是内嵌区。演示数据是示例。',
  exports: ['AgentQueue', 'depthSummary', 'queueDepth', 'queueOrder', 'workerSlots'],
  propParts: [
    {
      part: 'AgentQueue',
      note: '钉住的任务受控或不受控（openId / defaultOpenId）；暂停、并发、提到最前、取消都是给了回调才出现。',
    },
    { part: 'queueOrder', note: '纯函数：排队的次序，高优先在前，同级按入队早晚。' },
    { part: 'workerSlots', note: '纯函数：在跑的按开始早晚占槽，空槽是 null。' },
    { part: 'queueDepth', note: '纯函数：一段时间里每一刻在排队的个数。' },
    { part: 'depthSummary', note: '纯函数：现在、峰值、平均。' },
  ],
  states: [
    '排队：写排了多久；高优先的标小字。',
    '在跑：中性色进度条；被限流时条与字 warn 色，写倒计时。',
    '空槽：虚线框写 idle。',
    '失败：写错误，danger 色。',
    '背压：排队数超过 backpressure 时 warn 色，深度图上有虚线。',
    '暂停：按钮 aria-pressed 为真，写 resume。',
  ],
  donts: [
    '不要拿它看几个 Agent 随时间的分工：用 AgentLanes。',
    '不要拿它分析一次请求的耗时：用 TraceWaterfall。',
    '不要让件自己走钟：now 由调用方按自己的节奏给。',
  ],
  composition:
    'AgentQueue\n  头（标题 · 队列名 · dl 四个数 · Button 暂停 · 步进 group）\n  四列（排队 ol · 工位 ol · 完成 ul · 失败 ul；每个任务一个按钮）\n  region（详情 dl · Button × 2）\n  figure（深度图 svg · 摘要）\n  播报',
  keys: [
    ['Tab', '进任务列表（一个停点），再到详情里的按钮'],
    ['↑ ↓ / ← →', '在跑的、排队的、失败的、完成的依次走'],
    ['Home / End', '第一个 / 最后一个'],
    ['Enter / Space', '钉住或放开这个任务的详情'],
    ['Esc', '收起详情，焦点回到任务'],
  ],
  guidance: {
    aliases: ['Agent Queue', 'Job queue', 'Worker pool', '任务队列', '回补队列'],
    use: ['仓库回补、抓取任务排队等并发槽，要看积压、限流与失败。', '要让人调并发、暂停、插队或取消时，给对应的回调。'],
    avoid: ['看几个 Agent 随时间的分工用 AgentLanes。', '分析一次请求的耗时用 TraceWaterfall。'],
    a11y: [
      '每个任务是按钮，读屏名写名字、种类、状态、排第几、优先级、第几次与限流倒计时；一个 Tab 停点，方向键走。',
      '暂停是 aria-pressed 的开关；步进器的两个钮写动作，数字是 output。',
      '深度图对读屏隐藏，旁边有写成字的摘要；限流与背压在 aria-live 里播报。',
    ],
  },
} satisfies DocPage
