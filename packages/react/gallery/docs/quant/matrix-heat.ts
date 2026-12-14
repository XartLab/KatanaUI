// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 3630,
  id: 'matrix-heat',
  group: 'quant',
  cardHeight: 520,
  title: 'MatrixHeat 矩阵热力',
  summary:
    '行 × 列的格子按值着色（#260）：格内写数，悬停或聚焦一格出值与原因（空格出为什么空）；点列头把行按这一列排（降 → 升 → 取消），点行头把列按这一行排，空格永远排最后；空格写「—」、不着色，零也不着色。色阶两种：顺序（sequential，默认，计数、晋级率这类非负量：中性前景色的五档浓度，档位 = ⌊(值 − 0) / (最大值 − 0) × 5⌋，封顶 4，规则同 ThemeHeatMatrix）与发散（diverging，涨跌、净额：正数涨色、负数跌色，档位按两端绝对值较大的一边，红涨还是绿涨由根上的 data-updown 定）。ThemeHeatMatrix 的一般形：行、列、值、文字、原因都由调用方给。用在：连板区间对比（板位 × 交易日）、题材连榜（题材 × 交易日）。',
  exports: [
    'MatrixHeat',
    'defaultMatrixLabels',
    'matrixShade',
    'nextMatrixSort',
    'sortRowsByColumn',
    'sortColumnsByRow',
  ],
  propParts: [
    {
      part: 'MatrixHeat',
      note: 'columns 是 { id, label }[]，rows 是 { id, label, cells }[]，cells 跟 columns 一一对应：{ value, text?, reason? }，空格给 null 或 value: null。',
    },
    {
      part: 'matrixShade(value, scale, domain)',
      note: '纯函数：一个值的底色档 { level: 0–4, tone }；空格、零（顺序色阶里 ≤ 下界）返回 null。',
    },
    {
      part: 'sortRowsByColumn / sortColumnsByRow',
      note: '纯函数：行按某一列排、列按某一行排（返回原列序号的新次序）；空格永远最后，稳定。',
    },
    {
      part: 'nextMatrixSort(current, axis, key)',
      note: '纯函数：点表头的循环：没排 → 降序 → 升序 → 不排；点别的表头从降序起。',
    },
  ],
  states: [
    '空格：value 为 null、不是有限数或整格没给：格内写 labels.empty（默认「—」），不着色；悬停窗只写调用方给的 reason。',
    '零：顺序色阶里值不大于下界（默认 0）不着色，跟空格一样是容器底色，但格内照写 0；发散色阶里 0 不着色。',
    '字色：顺序色阶 0–2 档主文字色，3–4 档换深色字；发散色阶读主文字色（颜色封顶 64% 混透明，待浏览器 axe 实测对比度）。',
    '排序：点列头 = 行按这一列排，点行头 = 列按这一行排；一次只有一个排序；表头带 aria-sort 与小箭头；sort 受控，sortable=false 表头是普通的字。',
    '悬停与聚焦：悬停窗在格子上方（格子在右半边时窗靠左），聚焦的格子也出窗；选中的格子内描 1px 主文字色。',
  ],
  donts: [
    '不要拿涨跌色画计数：计数用顺序色阶（中性浓度），涨跌色只给有正负的量。',
    '不要在包里写原因的文字：reason 由调用方给（口径、样本数、为什么空）。',
    '不要用饼图或把矩阵拆成许多小图：行列一眼对比就是它的用处。',
  ],
  composition:
    'MatrixHeat\n  grid\n    表头行：角 | 列头按钮 × N\n    行：行头按钮 | 格 × N（数 · 悬停窗）\n  图例：低 | 五档 | 高（发散：跌五档 · 空 · 涨五档）',
  keys: [
    ['← / → / ↑ / ↓', '在格子之间走（Tab 只停一个格子）'],
    ['Home / End', '到这一行的第一格 / 最后一格'],
    ['Enter / Space', '选中这一格（onSelect）'],
  ],
  guidance: {
    aliases: ['热力矩阵', '连板区间对比', '题材连榜', 'Heat matrix', 'Heatmap grid'],
    use: [
      '两个维度交叉着看一个量：板位 × 交易日的晋级率、题材 × 交易日的涨幅；一眼看出哪一行、哪一天强。',
      '计数、占比这类非负量用顺序色阶；有正负的量（涨跌、净额）用发散色阶，红涨还是绿涨由根上的 data-updown 定。',
      '格子里写着数，颜色只是帮眼睛扫；原因（样本数、为什么空）写进 reason，悬停和聚焦都能读到。',
    ],
    avoid: [
      '行列是日期和品种的大表（几百行）用 DataGrid 的 heat 列；这个件是看得全的小矩阵。',
      '一个维度的排行用 BarList 一类，不用矩阵。',
      '不要拿涨跌色画计数。',
    ],
    a11y: [
      '照 APG Grid：role="grid"，方向键走格、Home / End 到行首行尾、Enter / Space 选中，Tab 只停一个格子。',
      '每格的读屏句子由 labels.cell 写，带值与原因；格内的字 aria-hidden，不重复读。',
      '列头、行头是按钮，排序后 aria-sort 写 ascending / descending，带小箭头；不只靠颜色看大小，格内有数字。',
      '文字对比度：顺序色阶 3–4 档换深色字；发散色阶封顶 64% 混透明。待浏览器 axe 实测。',
    ],
  },
} satisfies DocPage
