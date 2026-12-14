// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 3180,
  id: 'image-loading',
  group: 'motion',
  cardHeight: 280,
  title: 'ImageLoading 生成图加载',
  summary:
    '生成图的等待与出图，做法照 vibedesign.tips 024。等待时一片方点阵（点距 20px，居中）按九种图案之一呼吸：涟漪 ripple、fBm 呼吸 fbm（默认）、双螺旋 helix、静电颗粒 grain、螺旋臂 spiral、域扭曲 warp、正弦等离子 plasma、光带 band、雪花 snow；每点的亮度 v ∈ [0, 1] 由图案算，点半径 0.55px → 15% 点距、不透明度 0.1 → 1，靠边乘 0.45 + 0.55 × smoothstep(8, 72, 离边距离)。噪声是 4 个八度的值噪声 fBm（尺度 180px），时间轴按 period（默认 20 秒）绕回，原作里的角频率、扫带周期、雪的下落都取整到 period 里整圈，所以图案每 period 秒（除以呼吸倍数）精确重复一次。图解码完（image.decode）才出图：半调显影，每点取格内平均色，半径前一半按暗度先后长到半个点距（相切），后一半一起长到半对角线（铺满）；原图后一半从约 6.5px 的模糊对焦淡上来，同时从 1 + zoom（默认 10%）缩回原大。显影时长 = --dur-enter × revealMs / 1200（默认 1400ms），进度走 --ease-settle。各图案自带 024 的默认值（点距、点大小、尺度、呼吸、显影时长、放大）。',
  exports: ['ImageLoading', 'LOADING_PATTERNS', 'PATTERN_SETTINGS'],
  propParts: [
    {
      part: 'ImageLoading',
      note: 'src 要同源或 data: 地址才能取色；读不了像素就跳过半调直接淡入。settings 只覆盖要改的几项，其余用该图案的默认值。',
    },
  ],
  states: [
    '等待（aria-busy）：点阵淡入（--dur-gentle）后按图案呼吸；屏外与标签页隐藏时停。',
    '显影：进度 R 0 → 1，网点半径单调变大，R = 0.5 全部相切，R = 1 铺满；原图后一半对焦。',
    '完成（data-revealed）：原图在上，调 onRevealed。',
    '很快就好（data-fast）：离开始等不到 300ms 就解码完，不放点阵，原图 --dur-gentle 淡入。',
    '出错（data-status=error）：点阵停在当前帧，说明与重试由调用方放在旁边。',
    '减少动态效果：图案停在 t = 0，出图直接淡入，不放大。',
  ],
  donts: [
    '不要拿它当进度条：呼吸不代表进度。',
    '一屏几十个同时等时别都用 warp：它一个点要算 6 次 fBm，用 fbm 或 grain。',
    '框小于两个点距时看不出图案：小缩略图用 Skeleton。',
  ],
  composition: 'ImageLoading（div[role=img]，aria-label=alt）\n  canvas（aria-hidden，点阵）\n  img（alt 空，原图）',
  keys: [],
  guidance: {
    aliases: ['AI image placeholder', 'Generation loading', 'Halftone reveal', 'vibedesign.tips 024 image loading'],
    use: [
      '生成图、上传后处理这类要等几秒、结果是一张图的框；框要先有图的比例，等的时候不跳版。',
      '一处用一对（默认 fbm 配半调）；同一屏多张一起等时，各自的出图时刻由调用方错开（024 给的 3 × 3：0、560、220、820、380、1040、120、700、300ms）。',
      '出错时 status=error，点阵停住，说明与重试按钮放在框下面。',
    ],
    avoid: [
      '几十毫秒就回来的图不用（它会自己跳过点阵，但没必要挂）。',
      '颜色只用 token：点是正文色，框底是 surface-sunken；不拿状态色给点上色。',
    ],
    a11y: [
      '根是 role=img、aria-label 是 alt；等待时 aria-busy=true，画布与原图 aria-hidden / alt 空。',
      '减少动态效果：图案不动，出图直接淡入、不放大。',
    ],
  },
} satisfies DocPage
