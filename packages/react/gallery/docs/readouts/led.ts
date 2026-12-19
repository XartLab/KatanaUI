// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 180,
  id: 'led',
  group: 'readouts',
  cardHeight: 142,
  title: 'Led 状态灯',
  summary: '8px 的 StatusLED：默认熄灭，只表达真实状态；必须配文字或读屏名，不单靠颜色说话。',
  exports: ['Led', 'LINK_GROUPS'],
  propParts: [
    { part: 'Led', note: '一个 role=img 的 span，名字是 label。' },
    { part: 'LINK_GROUPS', note: '联动组名的列表 A、B、C、D；组的颜色是 token link-a 到 link-d。' },
  ],
  states: [
    'tone（SeverityExt）：off / neutral 熄灭（默认），accent 亮强调色，ok、warn、danger 亮状态色；联动组按组色。旧的 state（on 等于 accent）留一个版本。',
    '空心、小号两种形态；无文字的灯必须带读屏名。',
    '状态变了在灯外闪一圈：变坏（warn、danger）用警示闪，变好用涨色闪。',
  ],
  donts: [
    '不要拿它当装饰：只表达真实状态。',
    '不要单靠颜色说话，旁边要有文字或读屏名。',
    '联动组 A-D 的颜色取自 Graphite 信号色（赭、粉红、绿、琥珀），不含蓝：设计决定不用 TradingView 蓝。',
  ],
  composition: 'Led',
  keys: [],
  guidance: {
    aliases: ['Status indicator', 'Status dot', 'Badge dot', 'Pulse'],
    use: [
      '连接、数据源、任务是否在线的一点小标记。',
      '多个面板按联动组着色，表示它们同步。',
      '状态变了（如行情断线）在灯外闪一圈光晕：变坏用警示色，变好用涨色，各一次。',
      '语气传 tone（Severity 加 off / accent）：在线、进行中是 accent，已连上是 ok；手里是 Severity 的直接传，不用再写映射表。',
    ],
    avoid: ['要读出具体状态词时用 StatusIcon 或文字，不要只放灯。', '表示未读数用 notification-bell 的角标。'],
    a11y: ['role=img，读屏名取 label；只有灯没有文字时 label 必传。', '颜色不单独传意，旁边写状态文字。'],
  },
} satisfies DocPage
