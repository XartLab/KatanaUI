// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 1330,
  id: 'rate-limit-planner',
  group: 'blocks',
  cardHeight: 430,
  title: 'RateLimitPlanner 限额排程',
  summary:
    '一个数据源一天里的抓取任务（仓库回补、新闻轮询……）摆在时间轴上，叠起来的负载曲线跟它的限额比：头一行状态（在限额内 / 接近上限 / 超过限额）与峰值时刻；负载面积上一道限额实线、一道预警虚线（限额 × buffer），超过限额的部分涂 danger。每个任务一行，条可以拖（15 分对齐），聚焦后方向键挪 15 分、Shift 或 PageUp / PageDown 挪一小时、Home / End 到最早 / 最晚、Delete 删掉；已开始的任务（早于 now）不能挪。「错开」按负载大小一个个重摆压低峰值；每次挪动底栏播报结果。负载是矩形（匀速打请求），不是爬升再衰减；没有设置对话框与加任务。功能参照 affectUI 的 Rate Limit Planner（affectui.com/components/rate-limit-planner，2026-11-23 读；Pro 件，页上没写许可证：只读说明、实现原创，不装它的 registry），键位也照它。演示数据是示例，不是任何数据源的真实限额。',
  exports: ['RateLimitPlanner', 'clampStart', 'keyMove', 'loadCurve', 'peakOf', 'planStatus', 'spreadRuns'],
  propParts: [
    {
      part: 'RateLimitPlanner',
      note: '时间是从窗口开始算的分钟，钟点写法由 formatTime 给；受控且不给 onRunsChange 时只读。',
    },
    { part: 'clampStart', note: '纯函数：开始时间夹进窗口。' },
    { part: 'keyMove', note: '纯函数：键盘挪一个任务。' },
    { part: 'loadCurve', note: '纯函数：5 分一格的负载曲线。' },
    { part: 'peakOf', note: '纯函数：峰值与所在格。' },
    { part: 'planStatus', note: '纯函数：ok / near / over。' },
    { part: 'spreadRuns', note: '纯函数：贪心错开，峰值不升，已开始的不动。' },
  ],
  states: [
    '在限额内：ok 色状态牌。',
    '接近上限：峰值超过 限额 × buffer，warn 色。',
    '超过限额：danger 色，面积超出限额的部分涂 danger。',
    '已开始：条是斜纹灰，aria-disabled，没有删除钮，不能拖。',
    '只读：受控且不给 onRunsChange，没有删除钮与「错开」。',
    '没有任务：写 empty。',
  ],
  donts: [
    '不要拿它盯实时请求：它是排程，不是监控。',
    '不要一张图放几个限额：一个限额一张。',
    '不要在件里写死限额：各数据源的限额由调用方从适配器读。',
  ],
  composition:
    'RateLimitPlanner\n  头（标题 · 状态 · 峰值）\n  负载图（svg 面积 · 超限 · 预警线 · 限额线 · now）· 图例 · 横轴\n  ul（每个任务：名字 · 轨道与 slider 条 · 起止与速率 · 删除）\n  底栏（Button 错开 · 播报）',
  keys: [
    ['Tab', '依次聚焦每个任务的条、删除钮、错开'],
    ['← → / ↓ ↑', '早 / 晚 15 分'],
    ['Shift + 方向 / PageDown PageUp', '早 / 晚一小时'],
    ['Home / End', '最早（now 或窗口开始）/ 最晚'],
    ['Delete', '删掉这个任务，焦点到下一个'],
  ],
  guidance: {
    aliases: ['Rate Limit Planner', 'Quota schedule', 'Load planner', '限额排程', '抓取排程'],
    use: [
      '一个数据源一天里的回补、轮询、重算排在一起，按它的限额看峰值并错开。',
      '限额与 buffer 从适配器的限流配置读，不写死在页面里。',
    ],
    avoid: ['实时请求监控用 Meter 或系统监控。', '几个限额各用一张。'],
    a11y: [
      '每个任务的条是 role=slider，aria-valuetext 写起止与速率；已开始的 aria-disabled。',
      '负载图对读屏隐藏，状态、峰值与每次挪动的结果写成字（底栏 aria-live）。',
      '删除钮的读屏名带任务名；删除后焦点到下一个任务。',
    ],
  },
} satisfies DocPage
