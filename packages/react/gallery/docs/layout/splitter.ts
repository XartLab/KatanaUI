// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 1080,
  id: 'splitter',
  group: 'layout',
  cardHeight: 210,
  title: 'Splitter 分割线',
  summary:
    '一条 role=separator 的分割线：拖动零延迟、方向键 8px（Shift 32px）、Home / End、双击或 Enter 复位、靠近 1/3 1/2 2/3 吸附、两边最小尺寸。宿主只管排版，线只管比例。',
  exports: ['Splitter', 'clampSplitRatio', 'snapSplitRatio', 'splitKeyRatio', 'DEFAULT_SNAP_POINTS'],
  props: [
    {
      part: 'Splitter',
      note: '线放在它分开的两块之间，量父元素的宽高换算比例（父元素是 grid，线占中间一条轨道）。',
      rows: [
        { name: 'axis', type: "'row' | 'column'", desc: 'row = 左右两块（竖线）；column = 上下两块（横线）。' },
        { name: 'ratio', type: 'number', desc: '第一块占可用长度的比例，0 到 1。' },
        { name: 'defaultRatio', type: 'number', default: '0.5', desc: '双击与 Enter 回到的比例。' },
        { name: 'minFirst / minSecond', type: 'number', default: '0', desc: '两边最小尺寸（px）。' },
        {
          name: 'snapPoints / snapThresholdPx',
          type: 'number[] / number',
          default: '1/3 1/2 2/3 / 6',
          desc: '吸附点与半径；传空数组或 0 关掉吸附。',
        },
        {
          name: 'keyStepPx / fastStepPx',
          type: 'number',
          default: '8 / 32',
          desc: '方向键一步与 Shift 加速的一步。',
        },
        {
          name: 'onPreview',
          type: '(ratio) => void',
          desc: '拖动中每次移动：宿主直接写样式改布局（不要 setState）。',
        },
        { name: 'onChange', type: '(ratio) => void', desc: '提交：松手、方向键、双击、Enter。' },
        { name: 'onDraggingChange', type: '(dragging: boolean) => void', desc: '开始 / 结束拖动。' },
        {
          name: 'label / valueText',
          type: 'string / (ratio) => string',
          desc: '线的名字与读屏念的值（说明第一块占几成）。',
        },
      ],
    },
  ],
  states: [
    '默认：1px line-100 的线，中央 16×2 的把手。',
    '悬停：线变 line-200，把手提亮。',
    '拖动中：线 2px signal-orange 加发光，把手同色；两侧实时重排。',
    '键盘焦点：2px 焦点环。',
  ],
  donts: [
    '不要拿它拖出新面板或拖到边缘分裂（不是 docking）。',
    '拖动中不要触发面板内部的重渲染。',
    '不要让松手改掉用户拖到的精确位置（吸附只在半径内）。',
  ],
  composition: 'Splitter（role=separator）\n  把手',
  keys: [
    ['← →（或 ↑ ↓）', '挪 8px；Shift 挪 32px'],
    ['Home / End', '第一块缩到最小 / 放到最大'],
    ['Enter', '回到默认位置（APG 里 Enter 是折叠，这里没有折叠）'],
  ],
  guidance: {
    aliases: ['Resizer', 'Split pane', 'Divider handle', 'Gutter'],
    use: ['两块面板并排或上下排，用户要自己拖大小。', '拖到常用位置时吸附，比如对半。'],
    avoid: ['要拖出新面板或停靠，用工作区的 docking。', '固定比例的分隔，用 separator。'],
    a11y: [
      'role=separator、tabIndex=0，带 aria-orientation 与 aria-valuenow/min/max。',
      '读屏名取自 label；传 valueText 才会念「第一块占几成」而不是裸数字。',
      '键盘与值的行为照 WAI-ARIA 的 Window Splitter 模式。',
    ],
  },
} satisfies DocPage
