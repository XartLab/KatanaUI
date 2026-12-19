// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 2490,
  id: 'agent-run-list',
  group: 'ai',
  cardHeight: 520,
  title: 'AgentRunList Agent 运行列表',
  summary:
    'AgentRunDetail 的列表侧：分组的运行清单，一行一个运行：左上名字、左下副标题、右上状态字（灯加词，着状态色）、右下相对时间、行尾箭头；点一行回调 id，选中的行 aria-current。相对时间的文字（「6 分钟前开始」「昨天」）由调用方写好传进来，件不读钟。现有的 RunningNow 是标题栏胶囊加弹层、AgentFleet 是带状态环与子树的主卡，都不是平列表，所以补这一件。信息结构借自 Jamie Merrill 的 Agent tracker（x.com/jamiemerrill，2026-11-24 看截图）。演示数据是示例。',
  exports: ['AgentRunList'],
  propParts: [
    {
      part: 'AgentRunList',
      note: '分组与行都由调用方给；title 与 actions（如「新建」钮）可选；selectedId 受调用方管，onOpen 收到点的那一行的 id。',
    },
  ],
  states: [
    '行：名字与副标题在左，状态字与相对时间在右，行尾一个箭头；名字与副标题过长截断成省略号。',
    '状态字着状态色（在跑强调色、阻塞 warn、完成 ok、失败 danger、暂停中性），前面一盏灯，不单靠颜色。',
    '标题层级：列表标题是 headingLevel（2 到 6，默认 2），分组标题低一级；按所在页面的大纲传。',
    '悬停：行底变浅；选中（selectedId）：选中底色加 aria-current；键盘焦点：焦点环。',
  ],
  donts: [
    '不要拿它看一个运行的步骤与进度：用 AgentRunDetail。',
    '不要拿它放标题栏里的小胶囊：用 RunningNow。',
    '不要让件自己算相对时间：由调用方写好文字。',
  ],
  composition:
    'AgentRunList（section）\n  头（标题 h3 · 动作槽）\n  分组 × N（group · 小标题 h4 · ul）\n    li > button 行（名字 · 状态灯与词 · 副标题 · 相对时间 · 箭头）',
  keys: [
    ['Tab', '一行一个停点'],
    ['Enter / Space', '打开这一行的运行'],
  ],
  guidance: {
    aliases: ['Agent run list', 'Agent tracker', 'Runs', 'Agent list', '运行列表', '运行清单'],
    use: [
      '要列出一个 Agent 的最近几次运行或几个 Agent 的当前状态，一行一个，点开看详情。',
      '分组按「进行中」「本周」这类写，组名由调用方给。',
      '标题层级按所在页面的大纲传 headingLevel（2 到 6，默认 2）：列表标题用它，分组标题低一级。',
      '相对时间文字由调用方写好，件不读钟。',
    ],
    avoid: ['看一个运行的步骤用 AgentRunDetail。', '标题栏里的小胶囊用 RunningNow。'],
    a11y: [
      '每组是 role=group，用 aria-labelledby 指向分组标题（真标题 h4，读屏按 H 键能跳）；每行是原生按钮，读屏名依次写名字、副标题、状态词、时间；选中的行 aria-current="true"。',
      '状态字前的灯对读屏隐藏，状态词本身在读屏名里；行尾箭头对读屏隐藏。',
    ],
  },
} satisfies DocPage
