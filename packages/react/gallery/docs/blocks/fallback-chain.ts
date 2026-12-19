// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 1320,
  id: 'fallback-chain',
  group: 'blocks',
  cardHeight: 330,
  title: 'FallbackChain 回落链',
  summary:
    '一次取数按顺序试一串数据源（腾讯三个入口 → 新浪 → 东财 …）：请求节点在上，每个源一行（第几级、状态灯、源名与入口、状态字与原因、耗时），响应节点在下。失败的行写原因、竖线变 danger 虚线；正在试的灯亮强调色；答上的那一级之前的竖线点亮到响应；没用上的写「不需要」并变淡。全部失败时响应写「全部失败」，有 onRetry 就出「重试」。竖排有序列表，不画分叉图，不写花费。功能参照 affectUI 的 Fallback Chain（affectui.com/components/fallback-chain，2026-11-23 读；Pro 件，页上没写许可证：只读说明、实现原创，不装它的 registry）。演示数据是示例。',
  exports: ['FallbackChain', 'answeredLevel', 'chainOutcome'],
  propParts: [
    { part: 'FallbackChain', note: '源按回落顺序给；状态由调用方随请求推进改写。' },
    { part: 'answeredLevel', note: '纯函数：第几级答上（从 1 数）。' },
    { part: 'chainOutcome', note: '纯函数：答上的源、失败数、试了几级、是否用完、耗时。' },
  ],
  states: [
    '等待：灯熄灭、字变淡。',
    '在试：灯亮强调色，字 warn 色；头里的摘要是 status 区，读屏会播。',
    '失败：灯与字 danger，竖线虚线，后面跟原因。',
    '答上：灯与字 ok，响应节点 ok 色边框。',
    '不需要：变淡。',
    '全部失败：响应节点 danger 色边框；有 onRetry 出「重试」。',
  ],
  donts: ['不要拿它看耗时细节：用 TraceWaterfall。', '不要只靠灯色：状态与原因都写成字。'],
  composition:
    'FallbackChain\n  头（标题 · 摘要 status）\n  请求节点（请求 · 路由）\n  ol（每级一行：级号 · Led · 源名与入口 · 状态与原因 · 耗时）\n  响应节点（结果 · Button）',
  keys: [['Tab', '全部失败时聚焦「重试」']],
  guidance: {
    aliases: ['Fallback Chain', 'Source failover', 'Provider fallback', '回落', '数据源切换'],
    use: ['一次取数按顺序试几个源，要看这次走到第几级、前面为什么失败。'],
    avoid: ['看每一级的耗时细节用 TraceWaterfall。'],
    a11y: [
      '源是有序列表（ol），级号对读屏隐藏，次序由列表本身表达。',
      '头里的摘要是 role=status，状态变了会播报。',
      '状态与原因都写成字，灯只是辅助。',
    ],
  },
} satisfies DocPage
