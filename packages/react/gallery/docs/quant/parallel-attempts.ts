// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 1810,
  id: 'parallel-attempts',
  group: 'quant',
  cardHeight: 330,
  title: 'ParallelAttempts 并行尝试',
  summary:
    '一次参数扫描的几组同时跑：每组一行写名字、参数说明、进度条、状态（运行中写当前步，跑完写分数、小注与耗时，失败写原因），跑完且分最好的标「最优」。每个跑完的行有一个「用这组」单选，默认选中最优，点别的就改选。分数方向可配（lowerIsBetter），不写花费。进度条只是装饰，信息都在字里。功能参照 affectUI 的 Parallel Attempts（affectui.com/components/parallel-attempts，2026-11-23 读；Pro 件，页上没写许可证：只读说明、实现原创，不装它的 registry）。演示数据是示例。',
  exports: ['ParallelAttempts', 'attemptFill', 'bestAttempt', 'countAttempts'],
  propParts: [
    { part: 'ParallelAttempts', note: 'picked 不给时跟着最优走，用户点过就以用户的为准。' },
    { part: 'attemptFill', note: '纯函数：进度条长度，跑完满格、排队空、失败停在 progress。' },
    { part: 'bestAttempt', note: '纯函数：跑完且有分的里分最好的，并列取靠前的。' },
    { part: 'countAttempts', note: '纯函数：各状态的个数。' },
  ],
  states: [
    '图表契约（#289）：loading / error / 空（labels.empty）盖在列表的位置上，不画假行；行的排布按件自己的宽度（容器查询）换成两行，运行中的步骤字最多占 45%，不把名字挤成四行。',
    '排队：空条，写「排队」。',
    '运行中：中性墨色条到当前进度，右边写当前步。',
    '跑完：ok 色满条，写分数；最优的名字后标「最优」。',
    '失败：danger 色条停在失败处，写失败与原因。',
    '选中：左边一道强调线，按钮写「已选」。',
    '没有尝试：写 empty。',
  ],
  donts: ['不要拿它看一组参数的细节：用 ExperimentCard 或策略报告。', '不要把失败的组当成 0 分：它不参与最优。'],
  composition:
    'ParallelAttempts\n  头（标题 · 任务 · 计数）\n  radiogroup（每组一行：名字与最优 · 参数 · 进度条 · 状态 · 小注 · 用这组）',
  keys: [
    ['Tab', '依次聚焦跑完的组的「用这组」'],
    ['Space / Enter', '用这组'],
  ],
  guidance: {
    aliases: ['Parallel Attempts', 'Best of N', 'Parameter sweep', '参数扫描', '并行回测'],
    use: ['一次扫描的几组同时跑，要边跑边看谁领先，跑完选一组。', '分数越小越好（如回撤）给 lowerIsBetter。'],
    avoid: ['只有一组时用策略报告。', '要比几组的多个指标用 ExperimentCard。'],
    a11y: [
      '所有行在一个 radiogroup 里；只有跑完的行有「用这组」单选，读屏名带组名与分数。',
      '进度条对读屏隐藏，信息都在旁边的字里。',
    ],
  },
} satisfies DocPage
