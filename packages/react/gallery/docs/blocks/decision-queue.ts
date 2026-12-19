// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 1380,
  id: 'decision-queue',
  group: 'blocks',
  cardHeight: 600,
  title: 'DecisionQueue 建议队列',
  summary:
    '产品底线「Agent 输出只是带来源的建议，人接受后才生效」的界面：每张卡写建议动作、对象、理由摘要、置信与依据、来源链接、生成时间、过期倒计时，按钮 接受 / 拒绝 / 稍后，回调由调用方给。接受用按住确认（HoldToConfirm），单击不触发。队列按 待处理 / 已接受 / 已拒绝 / 已过期 筛选；已处理的收成一行（结果、谁、何时），点开看全文。件不改状态：回调后由调用方把条目状态改了再传回来。卡片照 uiarc（待核对）、一行记录照 TradingView 告警列表的读法，实现原创。演示数据是虚构的。',
  exports: ['DecisionQueue'],
  props: [
    {
      part: 'DecisionQueue',
      note: '筛选页与展开状态在件内；数据、文字、当前时间都由调用方传，件不认识任何应用或交易所。高度由外层给（列表自己滚）。',
      rows: [
        {
          name: 'items',
          type: 'DecisionItem[]',
          desc: '{ id, action, target, targetTag?, rationale, confidence?（0 到 1）, basis?, sources: {label, href}[], createdAt, expiresAt?, status, resolvedBy?, resolvedAt? }。status 是 pending / snoozed / accepted / rejected / expired。',
        },
        {
          name: 'now',
          type: 'number',
          desc: '当前毫秒时间：倒计时与过期都按它算，调用方每秒更新（件不在渲染里取时间）。',
        },
        {
          name: 'labels',
          type: 'DecisionQueueLabels',
          desc: '全部文字，包括各筛选页、各状态、按钮、接受的按住提示（acceptHint）、倒计时 expiresIn(秒)、各页空态。包里没有语言。',
        },
        {
          name: 'onAccept / onReject / onSnooze',
          type: '(item) => void',
          desc: '三个按钮的回调；接受要按住 holdMs 才回调。',
        },
        { name: 'holdMs', type: 'number', desc: '按住多久算接受，传给 HoldToConfirm（默认见该件）。' },
        {
          name: 'renderDetail',
          type: '(item) => ReactNode',
          desc: '卡上「详情」展开的内容，如 ConsensusBlock 的执行前检查；返回空就没有详情按钮。',
        },
        { name: 'renderTarget', type: '(item) => ReactNode', desc: '对象名旁的内容，如品种徽标。' },
        {
          name: 'defaultFilter / onFilterChange',
          type: 'DecisionFilter / callback',
          desc: '起始页（默认待处理）与切页通知。',
        },
      ],
    },
  ],
  states: [
    '待处理：灯亮、有倒计时，最后一分钟倒计时变琥珀；快过期的排在前。',
    '稍后：仍在待处理页，带「已推后」标记，不再给「稍后」按钮。',
    '过了有效期没人处理：按已过期画，不能再接受或拒绝（调用方不必先改状态）。',
    '已接受 / 已拒绝 / 已过期：收成一行（灯、结果、动作、对象、谁与何时），点开看理由与来源。',
    '灯的语气（decisionSeverity → ledOf，G6）：待处理 accent、稍后 warn、接受 ok、拒绝 danger、过期 off。',
  ],
  donts: [
    '不要把接受做成单击：它是不可撤的，必须按住。',
    '不要在件里取当前时间：传 now。',
    '不要让件自己改状态：回调后由调用方写回，来源才对得上账。',
  ],
  composition:
    'DecisionQueue\n  筛选 ToggleGroup（带计数）\n  ol\n    li 待处理：灯、生成时间、倒计时、动作与对象、理由、置信条与依据、来源链接、详情（ConsensusBlock）、HoldToConfirm 接受、拒绝、稍后\n    li 已处理：一行按钮（灯、结果、动作、对象、谁与何时），展开后理由与来源',
  keys: [
    ['Tab', '在筛选、卡上的来源、详情、按钮、已处理行间移动'],
    ['Space / Enter（按住）', '在「接受」上按住到填满才确认；松手退回'],
    ['Enter / Space', '触发拒绝、稍后、详情与已处理行的展开'],
  ],
  guidance: {
    aliases: ['Approval queue', 'Inbox', 'Task queue', 'Recommendation list'],
    use: [
      '系统给出的建议要人逐条接受、拒绝或推后。',
      '接受不可撤，必须按住确认。',
      '「详情」与已处理行的展开走 Collapsible 的测量高度（--dur-snappy，收 --dur-exit），可中途掉头，键盘触发直接到位；箭头转 90 度走 --dur-snappy。',
    ],
    avoid: ['系统自己执行、不需要人决定的事，用 system-monitor 看结果。', '纯展示的历史事件，用 event-timeline。'],
    a11y: [
      '外层是 section，读屏名取自 labels.queue；列表是带名字的 ol。',
      '接受按钮是 hold-to-confirm，读屏名写明要按住多久。',
      '展开与详情用 aria-expanded、aria-controls；时间用 time 元素。',
      '置信度条对读屏隐藏，数字在文字里。',
    ],
  },
} satisfies DocPage
