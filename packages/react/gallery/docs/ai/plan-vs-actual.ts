// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 2360,
  id: 'plan-vs-actual',
  group: 'ai',
  cardHeight: 230,
  title: 'PlanVsActual 计划对实际',
  summary:
    'Agent 动手前的计划与做的过程放在同一根时间轴上：头一行计划完成、推算完成与推移（晚了 warn 色）；每步一行写名字、状态（排队 / 进行中 / 超时 / 完成 / 超时完成）、轨道（计划是空心框，实际是实心条，超过计划时长的那一截 warn 色，没开始的步与进行中的步 now 之后的部分按推算位置画虚框）、计划对实际的时长；一道竖线是 now。推算：做完的用实际结束，正在做的按计划时长与 now 取晚的，没开始的接在上一步后面按计划时长排。时间单位与写法由调用方给。功能参照 affectUI 的 Plan vs Actual（affectui.com/components 目录页的说明，2026-11-23 读；Pro 件，页上没写许可证：只读说明、实现原创）。演示数据是示例。',
  exports: ['PlanVsActual', 'planDomain', 'planShift', 'projectPlan'],
  propParts: [
    { part: 'PlanVsActual', note: '步按计划次序给；now 与各时间同一单位。' },
    { part: 'planDomain', note: '纯函数：时间轴范围。' },
    { part: 'planShift', note: '纯函数：计划完成、推算完成与推移。' },
    { part: 'projectPlan', note: '纯函数：逐步推算状态、起止与超时。' },
  ],
  states: [
    '排队：名字变淡，轨道上是推算位置的虚框。',
    '进行中：实心条到 now，后面到推算结束是虚框。',
    '超时：进行中且超过计划时长，超出的一截 warn 色，状态字 warn。',
    '完成：实心亮条，状态字 ok。超时完成：超出的一截 warn 色。',
    '推移：晚了 warn 色，早了 ok 色，按时正文色。',
    '没有步：写 empty。',
  ],
  donts: ['不要拿它当待办清单：Agent 报进度用 AiTaskList。', '不要拿它比多个 Agent 并行：它只有一条顺序计划。'],
  composition:
    'PlanVsActual\n  头（标题 · dl 计划完成与推算完成 · 推移）\n  ol（每步一行：名字 · 状态 · 轨道（计划框 · 实际条 · 超时段 · 推算框 · now）· 时长）',
  keys: [],
  guidance: {
    aliases: ['Plan vs Actual', 'Schedule variance', '计划对实际', '进度偏差'],
    use: ['Agent 跑一份多步计划（取数、清洗、归因、写报告），要看哪一步超时、会晚多少。'],
    avoid: ['Agent 报进度的清单用 AiTaskList。', '几个 Agent 并行时这件不够：它只有一条顺序计划。'],
    a11y: ['步骤是有序列表；状态写成字。', '轨道对读屏隐藏，时长写在行尾的字里。'],
  },
} satisfies DocPage
