// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 3040,
  id: 'depth-ring',
  group: 'motion',
  cardHeight: 260,
  title: 'DepthRing 景深环形卡片',
  summary:
    'N 张子卡绕 y 轴等角分布（第 i 张在 2π(i − pos)/N），环半径让相邻卡中心弦长等于卡宽 + gap；拖拽、滚轮、方向键转动，松手吸附到最近一张（snappy 令牌曲线）。景深 depth = (R − z)/2R：模糊 ∝ depth（正后方 6px），暗度 ∝ depth（正后方 0.6）。facing="ring" 卡随环转，"camera" 卡总朝向观者。灵感：vibedesign.tips 景深环形卡片。',
  exports: ['DepthRing'],
  propParts: [
    {
      part: 'DepthRing',
      note: '整体是 role=region、aria-roledescription=carousel；只有正前方那张可聚焦，其余 inert 且 aria-hidden。',
    },
  ],
  states: [
    '静止：正前方一张清晰，越往后越糊越暗。',
    '拖拽：转位跟手（每张卡宽 + gap 的像素转一张），超过 4px 才算拖；松手吸附最近一张。',
    '滚轮：横纵都转，停下 140ms 后吸附。',
    '点侧面的卡：转到那一张（最短路线，不超过半圈）。',
    '减少动态效果：吸附直接到位，拖拽仍跟手。',
  ],
  donts: ['卡里不要放需要连续操作的控件：只有正前方那张能交互。', '不要超过 12 张：后面的卡挤在一起，糊成一片。'],
  composition: 'DepthRing（region）\n  div（舞台，透视）\n    div（转轴）\n      div（卡 × N，role=group）',
  keys: [
    ['← / →', '转到上一张 / 下一张'],
    ['Home / End', '转到第一张 / 最后一张'],
  ],
} satisfies DocPage
