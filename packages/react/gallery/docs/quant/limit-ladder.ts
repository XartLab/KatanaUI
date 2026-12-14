// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 390,
  id: 'limit-ladder',
  group: 'quant',
  cardHeight: 690,
  title: 'LimitLadder 连板天梯（A 股专有）',
  summary:
    'A 股涨跌停梯队，按板位从高到低分层。涨停方向展示晋级率和五项历史分位，跌停方向按连续跌停天数分组，分别统计仍在跌停、撬开过、翘板与止跌。数据、状态与文案由调用方传。',
  exports: ['LimitLadder', 'ladderBreadth', 'ladderDownSummary'],
  props: [
    {
      part: 'LimitLadder',
      rows: [
        {
          name: 'direction',
          type: "'up' | 'down'",
          default: "'up'",
          desc: 'down 用 DownLadderLabels，board 为连跌天数，firstDown 可把第 1 层写成首跌。隐藏晋级条和涨停分位。',
        },
        {
          name: 'history',
          type: 'LadderHistory',
          desc: '不含今天。highest、firstBoard、twoPlus 传板数或家数，promoteRate 传百分数（75），completeness 传比例（0.75）。',
        },
        {
          name: 'levels',
          type: 'LadderLevel[]',
          desc: '{ board, promoted?: [已晋级, 候选], items }；件自己按 board 从高到低排。空数组画空态。',
        },
        {
          name: 'levels[].items',
          type: 'LadderItem[]',
          desc: '{ code, name, change（百分数）, firstSeal?, sealAmount?（元，按 locale 缩写：zh-CN 写成 5.20 亿，en-US 写成 520.00 M，单位 labels.sealUnit 写成小字）, opens?, industry?, logo?, status }；没有的值写「—」。',
        },
        {
          name: 'labels',
          type: 'LimitLadderLabels | DownLadderLabels',
          desc: '板位单位、晋级率与只数文字、状态名、汇总读数名、列名、封单额单位（sealUnit，可选，写成 10px 次要色小字）、读屏名、空态文字，由调用方传。',
        },
        {
          name: 'locale',
          type: 'string',
          default: "'en-US'",
          desc: '封单额缩写的语言（#92）：zh-CN 是 万 / 亿（formatCnAmount 的写法，#158），en-US 是 K / M / B；跟 DataGrid compact 列同一个 formatCompactNumber。',
        },
        { name: 'selected', type: 'string | null', desc: '选中个股的代码；选中行左侧画 2px 强调条。' },
        {
          name: 'onSelect',
          type: '(item: LadderItem) => void',
          desc: '点击或 Enter / Space 选一行；给出整条（G6 起不再只给代码）。',
        },
        {
          name: 'rowActions',
          type: '(item: LadderItem) => RowAction[]',
          desc: '行快捷操作（#23，一般传 symbolMenu(...)）：悬停或键盘落到这一行时右端浮出前三颗带图标的按钮，右键、菜单键、Shift+F10 出整份菜单。不传就没有。按钮条与菜单的读屏名取 labels.rowActions、labels.rowMenu（可选，省略用英文）。',
        },
      ],
    },
  ],
  states: [
    'labels.summary 给了 firstBoard / twoPlus / completeness（#433，TSP E08）才多画这三项：首板 = 1 板封住的只数，2 板以上 = 2 板及以上封住的只数，完整度 = 2 到最高板之间有封住的票的档数 ÷（高度 − 1）、高度不到 3 写「—」；炸板、跌停、没涨停的不算宽度（ladderBreadth）。汇总读数多了自动折行。',
    '五项各取至少 20 个有限历史值，分位为小于等于今天的占比，四舍五入到整数。与 KATANAview #2644 的 percent_rank 不同，并列全计入。完整度比较原比例，晋级率沿用取整后的百分数。≥ P80 涨色、≤ P20 跌色，悬停写 labels.percentileTitle(p, n)。',
    '跌停汇总 ladderDownSummary 只从 down 算跌停家数、最高连跌和撬开过的家数（opens > 0）。priedOpen（翘板）和 stopped（止跌）按传入状态各自计数，无跌停时最高连跌写「—」。',
    '封住：状态标签取涨色（pnl-up，data-updown 互换时跟着换）。',
    '炸板：文字 55% 不透明，胶囊琥珀、全亮。跌停：文字淡显，胶囊跌色。没涨停：文字淡显，胶囊灰。',
    '选中：行底 6.5% 白，左侧 2px 强调条。',
  ],
  donts: [
    '不要把橙色用在数据上，它只给选中条。',
    '不要在件里写死中文或数据集字段；文字与数据由调用方传。',
    '没有数据时不要放样本行，传空数组。',
  ],
  composition:
    'LimitLadder\n  汇总读数（涨停 | 最高板 | 晋级率）\n  列头\n  listbox\n    层（group）：板位（粗体）| 单位 | 只数 | 晋级率 + 细条\n      行（option）：徽标 + 代码 + 名称 | 涨跌幅 | 首封 | 封单额 | 开板 | 行业 | 状态标签',
  keys: [
    ['↑ / ↓', '在行间移动焦点'],
    ['Enter / Space', '选中当前行'],
  ],
} satisfies DocPage
