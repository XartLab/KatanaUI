// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 3050,
  id: 'fluid-gradient',
  group: 'motion',
  cardHeight: 240,
  title: 'FluidGradient 流体渐变',
  summary:
    '种子梯度噪声做两层域扭曲（f(p + k·q(p + k·r(p)))），时间只平移采样坐标，所以同种子同时刻永远同一帧。颜色只取 2–4 个语义 token（预设 graphite（默认，只用灰）/ ember（加一点强调色），或自传 --token 名；状态色有含义，不拿来当装饰），分段 smoothstep 插值，输出永远在调色点之间。canvas2d 每 6px 一个采样、浏览器放大，30 帧封顶；屏外与标签页隐藏时停。灵感：vibedesign.tips 流体渐变。',
  exports: ['FluidGradient', 'FLUID_PRESETS'],
  propParts: [{ part: 'FluidGradient' }],
  states: [
    '运行：场时间每秒前进 0.12 × speed。',
    '暂停（paused）或屏外：停在当前帧。',
    'still：画指定时刻的一帧，不动。',
    '减少动态效果：画 t = 0 的一帧。',
    '换主题：重新取 token 色。',
  ],
  donts: ['不要在上面直接放小字而不加底：亮暗交界处对比不够。', '不要用颜色表示数据：图案是种子生成的装饰。'],
  composition: 'FluidGradient\n  canvas（aria-hidden）\n  div（children）',
  keys: [],
} satisfies DocPage
