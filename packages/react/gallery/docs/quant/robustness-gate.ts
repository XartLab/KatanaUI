// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 1790,
  id: 'robustness-gate',
  group: 'quant',
  cardHeight: 520,
  title: 'RobustnessGate 稳健性门',
  summary:
    '一组判定条：每条一行写名字、实测值、比较符号与阈值、一根小条（条长是实测值、一道刻线是阈值）与通过状态；全部通过才过门，有一条失败或没测出来就不过（未知不当通过放行）。阈值、比较方向（≥ ≤ > <）与数值写法全由调用方传，件里没有任何写死的数字。状态用文字加图标，不只靠颜色。新做；设计卡在 KATANAview 的 RobustnessGate。',
  exports: ['RobustnessGate', 'evaluateCheck', 'summarizeGate'],
  props: [
    {
      part: 'RobustnessGate',
      note: '阈值与口径全由调用方给。',
      rows: [
        {
          name: 'loading / loadingText / error / emptyDescription',
          type: 'ChartStatusProps',
          desc: '图表契约的三种状态（#289）：加载 200ms 后才出标记、出错带原始错误与重试；空的标题沿用原有的空文字。',
        },
        {
          name: 'checks',
          type: 'RobustnessCheck[]',
          desc: '{ id, name, value, threshold, op, format?, hint? }：op 是 gte / gt / lte / lt；value 为 null 是「未测出」。',
        },
        { name: 'label / title', type: 'string / ReactNode', desc: '整组读屏名与标题。' },
        {
          name: 'labels',
          type: 'RobustnessGateLabels',
          desc: '三列小标题、通过 / 未通过 / 未测出、过门 / 未过门、汇总写法（函数）、空态。',
        },
      ],
    },
  ],
  states: [
    '图表契约（#289）：loading / error / 空（labels.empty）盖在判定列表的位置上；加载与出错时不写结论与计数（不知道就不下结论）；行的排布按件自己的宽度（容器查询）。',
    '全部通过：头里「过门」加对勾。',
    '有失败：「未过门」加叉，失败的行写「未通过」。',
    '有未测出：那行写「未测出」，整组不过门。',
    '没有判定条：写 empty，不过门。',
  ],
  donts: ['不要在件里写死阈值：它们是策略判断。', '不要把未测出当通过。', '不要只靠颜色：状态有字有图标。'],
  composition:
    'RobustnessGate\n  头（标题 · 过门/未过门 · 通过计数）\n  列表（名字 · 实测值 比较符 阈值 · 小条与阈值刻线 · 状态）\n  来源行',
  keys: [],
  guidance: {
    aliases: ['Robustness checks', 'Go-live gate', 'Acceptance gate', 'Pass/fail checklist'],
    use: ['上线前把一组稳健性判据摆在一起：实测值、阈值、通过与否。', '阈值由策略负责人定，调用方传进来。'],
    avoid: ['只有一个数时用 metric-card。', '没测出的项传 null，不要拿 0 顶替。'],
    a11y: [
      '状态用对勾、叉、短横加文字，不只靠颜色。',
      '每行实测值、比较符号、阈值都是文字；条只是辅助（aria-hidden）。',
      '整组有读屏名，头里写过门与否和计数。',
    ],
  },
} satisfies DocPage
