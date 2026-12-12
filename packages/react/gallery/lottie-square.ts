// SPDX-License-Identifier: MIT
// 动效驱动层演示与轨迹测试用的极简 Lottie（#409，自己写的，不是第三方素材）：100×100 的画布，30 帧、30fps（1 秒），
// 一个 20×20 的方块从中心 x=10 线性走到 x=90（y 固定 50）。线性是这份素材自己的关键帧，便于轨迹测试按直线比对。
export const LOTTIE_SQUARE = {
  v: '5.7.0',
  fr: 30,
  ip: 0,
  op: 30,
  w: 100,
  h: 100,
  nm: 'square',
  ddd: 0,
  assets: [],
  layers: [
    {
      ddd: 0,
      ind: 1,
      ty: 4,
      nm: 'square',
      sr: 1,
      ks: {
        o: { a: 0, k: 100 },
        r: { a: 0, k: 0 },
        p: {
          a: 1,
          k: [
            { t: 0, s: [10, 50, 0], o: { x: 0, y: 0 }, i: { x: 1, y: 1 } },
            { t: 30, s: [90, 50, 0] },
          ],
        },
        a: { a: 0, k: [0, 0, 0] },
        s: { a: 0, k: [100, 100, 100] },
      },
      ao: 0,
      shapes: [
        {
          ty: 'gr',
          nm: 'box',
          it: [
            { ty: 'rc', nm: 'rect', d: 1, s: { a: 0, k: [20, 20] }, p: { a: 0, k: [0, 0] }, r: { a: 0, k: 0 } },
            { ty: 'fl', nm: 'fill', c: { a: 0, k: [1, 1, 1, 1] }, o: { a: 0, k: 100 }, r: 1 },
            {
              ty: 'tr',
              p: { a: 0, k: [0, 0] },
              a: { a: 0, k: [0, 0] },
              s: { a: 0, k: [100, 100] },
              r: { a: 0, k: 0 },
              o: { a: 0, k: 100 },
            },
          ],
        },
      ],
      ip: 0,
      op: 30,
      st: 0,
      bm: 0,
    },
  ],
} as const satisfies Record<string, unknown>
