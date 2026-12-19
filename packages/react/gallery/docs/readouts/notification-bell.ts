// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 740,
  id: 'notification-bell',
  group: 'readouts',
  cardHeight: 211,
  title: 'NotificationBell 提醒铃',
  summary: '带未读数的铃：数变多时铃从顶端摆一下，角标弹出，数字按增减方向滚；0 时角标收起。学自 rare-ui。',
  exports: ['NotificationBell'],
  propParts: [{ part: 'NotificationBell', note: '其余属性透传给 button。角标对读屏隐藏，数变了由名字（label）播报。' }],
  states: ['0：角标收起。', '有未读：角标弹出，数字按增减方向滚。', '数变多：铃从顶端摆一下。'],
  donts: [
    '铃是图标，label 必须传（读屏名字），而且要带未读数：数变了就换这个字符串。',
    '不要拿角标数表示别的量（价格、进度）：它只表示未读条数，超过 max 写「99+」。',
    '不需要数字的场合用 variant=dot，不要传 1 假装。',
  ],
  composition: 'NotificationBell\n  svg（铃，转轴在上）\n  span（角标）\n  span（role=status 播报）',
  keys: [['Enter / Space', '点击（按钮）']],
  guidance: {
    aliases: ['Notification', 'Bell icon', 'Alert indicator', 'Badge'],
    use: [
      '顶栏放提醒入口并显示未读数。',
      '只想提示「有新内容」不报数时用 dot 变体。',
      '未读数变多时按钮底色闪一下（橙色，600ms），变少不闪；列表里的新通知由调用方用 useEnterMarks 高亮 1.2 秒。',
    ],
    avoid: ['不是未读数而是状态时用 led。', '要列出提醒内容用 popover 或 sheet 接在它后面。'],
    a11y: ['本身是按钮，读屏名取 label，必传。', '带一个 role=status、aria-live=polite 的隐藏播报，未读数变了会读。'],
  },
} satisfies DocPage
