// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 1360,
  id: 'cost-waterfall',
  group: 'blocks',
  cardHeight: 420,
  title: 'CostWaterfall 花费瀑布',
  summary:
    '一次 Agent 会话的钱和 token 花在哪：每一步（模型调用、工具调用、子 Agent）按调用次序一行，条从前面各步的累计处起、长度是这一步的花费或 token，最后一行的条尾就是合计；负的花费是抵扣，条往回走。子 Agent 可折叠，它的数是自己的加子步的（不用预先加）。头一行写会话状态与合计；花费 / token 切换；「最贵一步」一键跳过去（展开上级、打开详情、聚焦）。每行写名字、种类、模型、量、时长、输入输出 token；Enter 打开详情（提示与回答，或工具的输入与输出，错误）。不复用 AttributionBars：它按大小排序、折「其他」、零轴对称（组件卡明写不用瀑布），这里要守调用次序与累计基线；复用的是 TraceWaterfall 的树键盘 moveSpan、series 色与 niceTicks。功能参照 affectUI 的 Cost Waterfall（affectui.com/components/cost-waterfall，2026-11-23 读；Pro 件，页上没写许可证：只读说明、实现原创，不装它的 registry）。演示数据是示例。',
  exports: ['CostWaterfall', 'costRows', 'priciestStep', 'stepTotals'],
  propParts: [
    { part: 'CostWaterfall', note: '模式、折叠、打开的详情都可受控；金额、token、时长的写法由调用方给。' },
    { part: 'costRows', note: '纯函数：按折叠展开成可见行，每行带累计轴上的起止。' },
    { part: 'priciestStep', note: '纯函数：叶子里最贵的一步与它的上级。' },
    { part: 'stepTotals', note: '纯函数：一步连同子步的花费、token 与时长。' },
  ],
  states: [
    '图表契约（#291）三种状态：盖在步骤树上（一块约三行高的框），头里不写合计、不画「最贵一步」、轴不写刻度；不给 emptyText 时没步骤照旧画空表。',
    'thresholds 是预算线：竖的 1px 虚线穿过每一行的轨道，指针在表上时变实线；数值字写在列头下面一行，靠线的一侧；按 mode 只画在花费或 token 那根轴上；超出轴的不撑大轴，在轴端写「→」。',
    '不接：十字线联动与标注轨道（横轴是累计量）、图例（每行写种类字）、提示框模式（详情区是逐行读数）、变矮三档（表随行数长高，maxHeight 封顶滚动）。容器窄于 720px 时轴只留头尾两个刻度字。',
    '完成：条是种类色；子 Agent 的条淡一些（盖住它的子步）。',
    '进行中：条带斜纹；头里写进行中（warn 色）。',
    '失败：条 danger 色，详情里写错误。',
    '抵扣：负花费，条是 ok 色虚线框、往回走。',
    '最贵一步：条外一圈 warn 描边。',
    '窄于 720px 藏输入输出两列；窄于 520px 条换到第二行。',
  ],
  donts: [
    '不要拿它看耗时：用 TraceWaterfall。',
    '不要拿它看几天、几周的用量与预算：用 Meter 或 AiContextMeter。',
    '不要预先把子步的数加到子 Agent 上：件会再加一次。',
  ],
  composition:
    'CostWaterfall\n  头（标题 · 任务 · 状态与合计）\n  ToggleGroup（花费 / token）· Button 最贵一步\n  列头（步骤 · 累计轴刻度 · 量 · 时长 · 输入 · 输出）\n  tree（每行 treeitem：折叠箭头 · 种类 · 名字 · 模型 · 条 · 数）\n  region（详情：pre 提示 / 回答 · 错误）',
  keys: [
    ['Tab', '切换、最贵一步、步骤树（一个停点）、详情里的长文本框'],
    ['↑ ↓', '上一行 / 下一行'],
    ['→', '收着的子 Agent 先展开，展开的到第一个子'],
    ['←', '展开的先收起，否则回上级'],
    ['Home / End', '第一行 / 最后一行'],
    ['Enter / Space', '打开或收起这一步的详情'],
    ['Esc', '收起详情，焦点回到这一行'],
  ],
  guidance: {
    aliases: ['Cost Waterfall', 'Token usage', 'Run cost', '花费', 'token 用量'],
    use: [
      '一次 Agent 会话结束（或进行中）要看钱和 token 花在哪一步。',
      '子 Agent 的数不要预先加，件会把子步加上去。',
      '有抵扣（缓存命中、退款）就写负的 cost。',
    ],
    avoid: ['看耗时用 TraceWaterfall。', '看几天的预算用 Meter 或 AiContextMeter。'],
    a11y: [
      'role=tree，每行 treeitem 带层级，读屏名写名字、种类、状态、花费、token 与时长；子 Agent 有 aria-expanded。',
      '花费 / token 是两个 aria-pressed 的切换钮。',
      '详情里的长文本框可以 Tab 进去用键盘滚；Esc 收起并回到这一行。',
    ],
  },
} satisfies DocPage
