// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 3070,
  id: 'target-lock',
  group: 'motion',
  cardHeight: 200,
  title: 'TargetLock 锁定框',
  summary:
    '包住任意元素：四角括号从外 18px 一格一格收拢（6 帧，落在 3px 像素格上）贴合目标盒 → 像素化光柱从底升到顶（8 帧，顶沿有锯齿像素块）→ 锁定；之后约 12% 的帧有偶发像素块与一条细线划过。全是 12 帧/秒的离散帧，不做连续插值。默认悬停或键盘聚焦时锁定，active 受控。灵感：designeer.xyz 上 spoony 的作品。',
  exports: ['TargetLock'],
  propParts: [{ part: 'TargetLock' }],
  states: [
    '未锁定：只有被包住的元素。',
    '收拢（data-phase=bracket）：括号离目标盒的距离逐帧减小，第 6 帧起为 0。',
    '扫描（data-phase=beam）：第 j 帧亮 ceil(行数 × (j+1)/8) 行。',
    '锁定（data-phase=locked）：括号贴合，tag 出现；glitch 开着时偶发干扰。',
    '减少动态效果：直接画锁定帧，没有干扰。',
  ],
  donts: ['不要同时锁定好几个目标：括号与光柱抢注意力。', '不要把它当选中态：它是瞬间的强调，读屏不播报。'],
  composition: 'TargetLock\n  children\n  svg（aria-hidden，括号、光柱、干扰）\n  span（tag）',
  keys: [],
} satisfies DocPage
