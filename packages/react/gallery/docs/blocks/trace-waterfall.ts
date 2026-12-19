// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 1310,
  id: 'trace-waterfall',
  group: 'blocks',
  cardHeight: 340,
  title: 'TraceWaterfall 链路瀑布',
  summary:
    '一次数据请求的链路：哪个源慢、哪次重试、解析花了多久。左边是可折叠的 span 树，中间是时间轴上的条（按种类取 series 色，失败 danger，运行中斜纹并长到 now），右边是耗时与调用方写的一个小数（行数、字节、HTTP 状态）；跑完的叶子里最慢的标「最慢」。Enter 打开这一步的详情（种类、状态、开始、耗时、说明、错误），是表下的内嵌区，不弹对话框。不写 token 与花费。功能参照 affectUI 的 Trace Waterfall（affectui.com/components/trace-waterfall，2026-11-23 读；Pro 件，页上没写许可证：只读说明、实现原创，不装它的 registry）。演示数据是示例。',
  exports: [
    'TraceWaterfall',
    'moveSpan',
    'slowestSpan',
    'spanEnd',
    'traceAxis',
    'traceExtent',
    'traceStatus',
    'visibleSpans',
  ],
  propParts: [
    { part: 'TraceWaterfall', note: '时间都是从请求开始算的毫秒；折叠（collapsed）与详情（openId）都可受控。' },
    { part: 'moveSpan', note: '纯函数：树的键盘移动，带展开收起。' },
    { part: 'slowestSpan', note: '纯函数：跑完的叶子里耗时最长的。' },
    { part: 'spanEnd', note: '纯函数：span 的结束，运行中长到 now。' },
    { part: 'traceAxis', note: '纯函数：时间轴范围与整齐刻度。' },
    { part: 'traceExtent', note: '纯函数：整棵树最晚的结束。' },
    { part: 'traceStatus', note: '纯函数：整次请求的状态。' },
    { part: 'visibleSpans', note: '纯函数：按折叠展开成可见行。' },
  ],
  states: [
    '图表契约（#291）三种状态：root 可传 null（还没回来时），盖在 span 树上，头里不写名字与耗时、轴不写刻度。thresholds 是超时线 / SLA：竖的 1px 虚线穿过每一行，指针在表上时变实线，数值字在列头下面一行，超出轴的在轴端写「→」、不撑大轴。',
    'span 名字很长（不带空格的 URL）时截断加省略号，不伸进条那一列，全名在 title 与详情里。不接联动与标注轨道（横轴是请求开始后的毫秒数）、图例、提示框模式、变矮三档。',
    '完成：条是种类色；头里写「完成 · 总耗时」（ok 色）。',
    '运行中：条带斜纹并长到 now，每行一道 now 竖线；头里 warn 色。',
    '失败：条与结果是 danger 色；根失败时头里 danger 色。',
    '最慢：名字后 warn 色小标，条加一圈 warn 描边。',
    '折叠：箭头朝右，子行不渲染。',
  ],
  donts: ['不要拿它看几个任务一天里的排程：用 RateLimitPlanner。', '不要把父 span 当成最慢：它的耗时含子。'],
  composition:
    'TraceWaterfall\n  头（标题 · 请求名 · 状态与总耗时）\n  列头（步骤 · 时间轴刻度 · 耗时 · 结果）\n  tree（每行 treeitem：折叠箭头 · 名字 · 说明 · 最慢 · 条 · 耗时 · 结果）\n  region（详情 dl）',
  keys: [
    ['Tab', '进树（一个停点）'],
    ['↑ ↓', '上一行 / 下一行'],
    ['→', '收着的先展开，展开的到第一个子'],
    ['←', '展开的先收起，否则回父'],
    ['Home / End', '第一行 / 最后一行'],
    ['Enter / Space', '打开或收起详情'],
    ['Esc', '收起详情'],
  ],
  guidance: {
    aliases: ['Trace Waterfall', 'Span timeline', 'Request trace', '链路', '耗时瀑布'],
    use: ['一次取数慢了，要看哪个源慢、重试了几次、解析花了多久。', '运行中的请求传 now，条会长到它。'],
    avoid: ['看一天的任务排程用 RateLimitPlanner。', '看回落顺序用 FallbackChain。'],
    a11y: [
      'role=tree，有子的行有 aria-expanded；一个 Tab 停点。',
      '每行的读屏名写名字、种类、状态、耗时、结果与是否最慢。',
      '时间轴、网格与条对读屏隐藏。',
    ],
  },
} satisfies DocPage
