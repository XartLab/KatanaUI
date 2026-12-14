// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 3810,
  id: 'system-status',
  group: 'feedback',
  cardHeight: 300,
  title: 'SystemStatus 全站消息条',
  summary:
    '贴在应用顶上、占满宽的系统消息：维护、断线重连、数据延迟、新功能。最低 36 高，语气色 10% 叠在实底上、底下 1px 语气色的边；图标、可选的粗体标题、一两行字、末尾动作、可选的关闭钮。照 Salt SystemStatus（Apache-2.0，只取结构）。',
  exports: ['SystemStatus'],
  propParts: [
    {
      part: 'SystemStatus',
      note: '其余属性透传给 div；children 是消息正文。给了 onDismiss 必须给 dismissLabel。',
    },
  ],
  states: [
    'tone：info（默认，蓝）、ok、warn、danger、neutral；图标形状各不同（信息 i、对勾、三角感叹、八角感叹，neutral 同 info），不只靠颜色。',
    'role 默认按语气：warn、danger 是 alert，其余是 status；页面一打开就在的传 role="note"。',
    '底是语气色叠在 container-primary 的实底上：吸顶时下面的内容不会透上来。',
    '有动作时动作靠右；容器窄到放不下时动作换到下一行仍靠右，关闭钮固定在右上。',
    'icon={null} 不画图标；传别的节点换掉默认图标。',
  ],
  donts: [
    '只管全站的事：跟当前任务有关的提示用 Alert，要打断操作的用 Dialog，一次性的结果用 Toast。',
    '一屏只放一条：多条同时来时由调用方挑最要紧的一条，其余收进通知中心。',
    '不要放长段落：一两行字，详情放进动作里的链接。',
    '关掉以后要不要再出现，是调用方记、调用方定；件不记。',
  ],
  composition:
    'SystemStatus（div）\n  图标（span，aria-hidden）\n  内容\n    标题（strong，可选）\n    正文\n  动作（div，可选）\n  关闭（button，有 onDismiss 时）',
  keys: [['Tab', '走到动作与关闭钮']],
} satisfies DocPage
