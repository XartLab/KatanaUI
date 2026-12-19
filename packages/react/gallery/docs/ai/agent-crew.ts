// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 2470,
  id: 'agent-crew',
  group: 'ai',
  cardHeight: 420,
  title: 'AgentCrew 多角色小组',
  summary:
    '一个主 Agent 带一组常驻的子 Agent（研究员、风控、撰稿……），所有成员一直摆着：每张卡写名字、模型、状态（在忙 / 空闲 / 暂停 / 要你 / 做完 / 失败）、正在做什么与上下文条（到 80% 变 warn、95% 变 danger；给了上限写「136k / 200k」），卡下一行写工具与最近交接。宽于 560px 子 Agent 在主 Agent 下面并排，第三层起小一号。新交接（handoffs 里新出现的 id）到达时，接手的卡从进来的那一边升起一层底色再淡掉，读屏播报谁交给谁；打开时已有的不亮。点卡或 Enter 打开详情：任务、模型、用时、花费、token、工具、最近交接与引导动作（留言总在；在忙可暂停、停止；暂停可继续；要你可批准、拒绝；失败可重试），只回调 onSteer。给了 projects 时标题换成项目切换。件不取时间。功能参照 affectUI 的 Agent Crew（affectui.com/components/agent-crew，2026-11-23 读；Pro 件，页上没写许可证：只读说明、实现原创，不装它的 registry）；交接灯不沿连线走，详情用居中的 Dialog。演示数据是示例。',
  exports: ['AgentCrew', 'crewContextLevel', 'steerActions'],
  propParts: [
    { part: 'AgentCrew', note: '花费、时长、token 的写法都由调用方给；onSteer 收到动作与留言。' },
    { part: 'crewContextLevel', note: '纯函数：上下文占比的档（ok / warn / danger）。' },
    { part: 'steerActions', note: '纯函数：这个状态下能用哪些引导动作。' },
  ],
  states: [
    '在忙：状态字强调色。要你：warn 边与字。失败：danger 边与字。',
    '上下文：ok 中性灰，≥ 80% warn，≥ 95% danger；数字跟着变色。',
    '交接到达：接手的卡升起一层强调色的底，900ms 淡掉（时长待定）。',
    '换项目：卡片轻升进场。',
    '第三层：卡 52px，不画上下文条。',
  ],
  donts: [
    '不要拿它看来来去去、各有花费与审批的子 Agent：用 AgentTree。',
    '不要拿它看一个 Agent 的步骤：用 AiTaskList。',
    '不要拿它看 Agent 之间的整段对话：用 AiConversation。',
  ],
  composition:
    'AgentCrew\n  头（标题或项目 Select · 在忙与要你）\n  ul tree\n    li treeitem（卡：名字 · 模型 · 状态 · 在做什么 · 上下文条；卡下：工具 · 最近交接）\n      ul group\n  Dialog 详情（dl 事实 · 引导 Button · 留言 Textarea）\n  播报',
  keys: [
    ['Tab', '进小组（一个停点），再到项目切换'],
    ['↑ ↓ / ← →', '按读的次序到上一张 / 下一张卡'],
    ['Home / End', '主 Agent / 最后一张'],
    ['Enter / Space', '打开详情'],
    ['Esc', '先收起留言框，再关详情，焦点回卡'],
  ],
  guidance: {
    aliases: ['Agent Crew', 'Agent team', 'Multi-agent crew', '多角色小组', 'Agent 小组'],
    use: [
      '一组常驻的 Agent（主管带研究员、风控、撰稿）一直在，要看谁在忙、谁要你、上下文快满了没有。',
      '交接接 handoffs（新 id 才点亮）；引导动作接 onSteer，再改数据里的状态。',
      '几个项目各一组时给 projects 与 onProjectChange。',
    ],
    avoid: ['来来去去、按分支算花费的子 Agent 用 AgentTree。', '一个 Agent 的步骤用 AiTaskList。'],
    a11y: [
      'role=tree，每张卡是 treeitem，读屏名写名字、状态、在做什么与上下文占比；aria-haspopup 为 dialog。',
      '详情是以成员命名的 Dialog，关了焦点回卡；留言框有 label，Esc 先收起它。',
      '交接与引导动作在 aria-live 里播报；项目切换是按钮加 listbox（Select）。',
    ],
  },
} satisfies DocPage
