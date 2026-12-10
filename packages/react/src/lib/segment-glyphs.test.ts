// SPDX-License-Identifier: MIT
// segment-glyphs 与原版 segments.cjs（design-pipeline d65bff7）对账；0–9 的段表、十四段与七段一致、变值只切差异段。
import { describe, expect, it } from 'vite-plus/test'
import {
  FOURTEEN,
  FOURTEEN_IDS,
  SEVEN,
  SEVEN_IDS,
  hasSegmentGlyph,
  layoutSegments,
  litSegments,
  segmentDiff,
  sevenSegmentPaths,
  type SegmentMode,
} from './segment-glyphs.ts'

// 原版 set() 的输出（node 跑 segments.cjs）：默认参数 '12:-8.9'；终末地计数器的量 '0123456789'（slant 0.176、width 0.63、stem/bar 0.2）。
// prettier-ignore
const ORIGINAL = {"seg":{"lit":"M28.4 60.8L34.0 60.8L34.0 79.6L28.4 79.6ZM28.4 80.4L34.0 80.4L34.0 99.2L28.4 99.2ZM44.4 60.0L55.6 60.0L55.6 64.4L44.4 64.4ZM44.4 77.8L55.6 77.8L55.6 82.2L44.4 82.2ZM44.4 95.6L55.6 95.6L55.6 100.0L44.4 100.0ZM56.4 60.8L62.0 60.8L62.0 79.6L56.4 79.6ZM38.0 80.4L43.6 80.4L43.6 99.2L38.0 99.2ZM66.0 70.7L71.2 70.7L71.2 75.9L66.0 75.9ZM66.0 84.1L71.2 84.1L71.2 89.3L66.0 89.3ZM81.6 77.8L92.8 77.8L92.8 82.2L81.6 82.2ZM109.6 60.0L120.8 60.0L120.8 64.4L109.6 64.4ZM109.6 77.8L120.8 77.8L120.8 82.2L109.6 82.2ZM109.6 95.6L120.8 95.6L120.8 100.0L109.6 100.0ZM103.2 60.8L108.8 60.8L108.8 79.6L103.2 79.6ZM121.6 60.8L127.2 60.8L127.2 79.6L121.6 79.6ZM103.2 80.4L108.8 80.4L108.8 99.2L103.2 99.2ZM121.6 80.4L127.2 80.4L127.2 99.2L121.6 99.2ZM131.2 94.8L136.4 94.8L136.4 100.0L131.2 100.0ZM146.8 60.0L158.0 60.0L158.0 64.4L146.8 64.4ZM146.8 77.8L158.0 77.8L158.0 82.2L146.8 82.2ZM146.8 95.6L158.0 95.6L158.0 100.0L146.8 100.0ZM140.4 60.8L146.0 60.8L146.0 79.6L140.4 79.6ZM158.8 60.8L164.4 60.8L164.4 79.6L158.8 79.6ZM158.8 80.4L164.4 80.4L164.4 99.2L158.8 99.2Z","off":"M16.4 60.0L27.6 60.0L27.6 64.4L16.4 64.4ZM16.4 77.8L27.6 77.8L27.6 82.2L16.4 82.2ZM16.4 95.6L27.6 95.6L27.6 100.0L16.4 100.0ZM10.0 60.8L15.6 60.8L15.6 79.6L10.0 79.6ZM10.0 80.4L15.6 80.4L15.6 99.2L10.0 99.2ZM38.0 60.8L43.6 60.8L43.6 79.6L38.0 79.6ZM56.4 80.4L62.0 80.4L62.0 99.2L56.4 99.2ZM81.6 60.0L92.8 60.0L92.8 64.4L81.6 64.4ZM81.6 95.6L92.8 95.6L92.8 100.0L81.6 100.0ZM75.2 60.8L80.8 60.8L80.8 79.6L75.2 79.6ZM93.6 60.8L99.2 60.8L99.2 79.6L93.6 79.6ZM75.2 80.4L80.8 80.4L80.8 99.2L75.2 99.2ZM93.6 80.4L99.2 80.4L99.2 99.2L93.6 99.2ZM140.4 80.4L146.0 80.4L146.0 99.2L140.4 99.2Z","width":154.4},"segSlant":{"lit":"M-146.5 0.0L-137.5 0.0L-139.2 10.0L-148.2 10.0ZM-153.5 40.0L-144.5 40.0L-146.3 50.0L-155.3 50.0ZM-157.9 1.3L-147.9 1.3L-152.0 24.4L-162.0 24.4ZM-136.4 1.3L-126.4 1.3L-130.5 24.4L-140.5 24.4ZM-162.2 25.6L-152.2 25.6L-156.3 48.8L-166.3 48.8ZM-140.7 25.6L-130.7 25.6L-134.8 48.8L-144.8 48.8ZM-102.9 1.3L-92.9 1.3L-97.0 24.4L-107.0 24.4ZM-107.2 25.6L-97.2 25.6L-101.3 48.8L-111.3 48.8ZM-79.5 0.0L-70.5 0.0L-72.2 10.0L-81.2 10.0ZM-83.0 20.0L-74.0 20.0L-75.7 30.0L-84.7 30.0ZM-86.5 40.0L-77.5 40.0L-79.3 50.0L-88.3 50.0ZM-69.4 1.3L-59.4 1.3L-63.5 24.4L-73.5 24.4ZM-95.2 25.6L-85.2 25.6L-89.3 48.8L-99.3 48.8ZM-45.9 0.0L-36.9 0.0L-38.7 10.0L-47.7 10.0ZM-49.5 20.0L-40.5 20.0L-42.2 30.0L-51.2 30.0ZM-53.0 40.0L-44.0 40.0L-45.7 50.0L-54.7 50.0ZM-35.9 1.3L-25.9 1.3L-30.0 24.4L-40.0 24.4ZM-40.2 25.6L-30.2 25.6L-34.3 48.8L-44.3 48.8ZM-16.0 20.0L-7.0 20.0L-8.7 30.0L-17.7 30.0ZM-23.9 1.3L-13.9 1.3L-18.0 24.4L-28.0 24.4ZM-2.4 1.3L7.6 1.3L3.5 24.4L-6.5 24.4ZM-6.7 25.6L3.3 25.6L-0.8 48.8L-10.8 48.8ZM21.1 0.0L30.0 0.0L28.3 10.0L19.3 10.0ZM17.5 20.0L26.5 20.0L24.8 30.0L15.8 30.0ZM14.0 40.0L23.0 40.0L21.3 50.0L12.3 50.0ZM9.6 1.3L19.6 1.3L15.5 24.4L5.5 24.4ZM26.8 25.6L36.8 25.6L32.7 48.8L22.7 48.8ZM54.6 0.0L63.6 0.0L61.8 10.0L52.8 10.0ZM51.0 20.0L60.0 20.0L58.3 30.0L49.3 30.0ZM47.5 40.0L56.5 40.0L54.8 50.0L45.8 50.0ZM43.1 1.3L53.1 1.3L49.0 24.4L39.0 24.4ZM38.8 25.6L48.8 25.6L44.7 48.8L34.7 48.8ZM60.3 25.6L70.3 25.6L66.2 48.8L56.2 48.8ZM88.1 0.0L97.1 0.0L95.3 10.0L86.3 10.0ZM98.1 1.3L108.1 1.3L104.0 24.4L94.0 24.4ZM93.8 25.6L103.8 25.6L99.7 48.8L89.7 48.8ZM121.5 0.0L130.6 0.0L128.8 10.0L119.8 10.0ZM118.0 20.0L127.0 20.0L125.3 30.0L116.3 30.0ZM114.5 40.0L123.5 40.0L121.8 50.0L112.8 50.0ZM110.1 1.3L120.1 1.3L116.0 24.4L106.0 24.4ZM131.6 1.3L141.6 1.3L137.5 24.4L127.5 24.4ZM105.8 25.6L115.8 25.6L111.7 48.8L101.7 48.8ZM127.3 25.6L137.3 25.6L133.2 48.8L123.2 48.8ZM155.1 0.0L164.1 0.0L162.3 10.0L153.3 10.0ZM151.5 20.0L160.5 20.0L158.8 30.0L149.8 30.0ZM148.0 40.0L157.0 40.0L155.3 50.0L146.3 50.0ZM143.6 1.3L153.6 1.3L149.5 24.4L139.5 24.4ZM165.1 1.3L175.1 1.3L171.0 24.4L161.0 24.4ZM160.8 25.6L170.8 25.6L166.7 48.8L156.7 48.8Z","off":"M-150.0 20.0L-141.0 20.0L-142.7 30.0L-151.7 30.0ZM-113.0 0.0L-104.0 0.0L-105.7 10.0L-114.7 10.0ZM-116.5 20.0L-107.5 20.0L-109.2 30.0L-118.2 30.0ZM-120.0 40.0L-111.0 40.0L-112.8 50.0L-121.8 50.0ZM-124.4 1.3L-114.4 1.3L-118.5 24.4L-128.5 24.4ZM-128.7 25.6L-118.7 25.6L-122.8 48.8L-132.8 48.8ZM-90.9 1.3L-80.9 1.3L-85.0 24.4L-95.0 24.4ZM-73.7 25.6L-63.7 25.6L-67.8 48.8L-77.8 48.8ZM-57.4 1.3L-47.4 1.3L-51.5 24.4L-61.5 24.4ZM-61.7 25.6L-51.7 25.6L-55.8 48.8L-65.8 48.8ZM-12.4 0.0L-3.4 0.0L-5.2 10.0L-14.2 10.0ZM-19.5 40.0L-10.5 40.0L-12.2 50.0L-21.2 50.0ZM-28.2 25.6L-18.2 25.6L-22.3 48.8L-32.3 48.8ZM31.1 1.3L41.1 1.3L37.0 24.4L27.0 24.4ZM5.3 25.6L15.3 25.6L11.2 48.8L1.2 48.8ZM64.6 1.3L74.6 1.3L70.5 24.4L60.5 24.4ZM84.5 20.0L93.5 20.0L91.8 30.0L82.8 30.0ZM81.0 40.0L90.0 40.0L88.3 50.0L79.3 50.0ZM76.6 1.3L86.6 1.3L82.5 24.4L72.5 24.4ZM72.3 25.6L82.3 25.6L78.2 48.8L68.2 48.8ZM139.3 25.6L149.3 25.6L145.2 48.8L135.2 48.8Z","width":333}} as const

// 七段 0–9 的标准亮段（a 顶、b 右上、c 右下、d 底、e 左下、f 左上、g 中）。
const DIGITS: Record<string, string> = {
  0: 'abcdef',
  1: 'bc',
  2: 'abdeg',
  3: 'abcdg',
  4: 'bcfg',
  5: 'acdfg',
  6: 'acdefg',
  7: 'abc',
  8: 'abcdefg',
  9: 'abcdfg',
}
const sorted = (set: Iterable<string>) => [...set].toSorted().join('')

describe('segment-glyphs：与原版同输出', () => {
  it('亮段 path、暗段 path、宽度', () => {
    expect(sevenSegmentPaths('12:-8.9', { x: 10, y: 100, height: 40 })).toEqual(ORIGINAL.seg)
    expect(
      sevenSegmentPaths('0123456789', {
        x: 0,
        y: 50,
        height: 50,
        slant: 0.176,
        width: 0.63,
        stem: 0.2,
        bar: 0.2,
        gap: 0.025,
        space: 0.04,
        anchor: 'middle',
      }),
    ).toEqual(ORIGINAL.segSlant)
  })
})

describe('segment-glyphs：段表', () => {
  it('七段 0–9 与标准表一致', () => {
    for (const [digit, lit] of Object.entries(DIGITS)) {
      expect(sorted(SEVEN[digit]!)).toBe(lit)
      expect(sorted(litSegments(digit, 7))).toBe(lit)
    }
  })

  it('十四段 0–9 把 g1、g2 并成 g 后与七段一致，且不亮斜段与中竖', () => {
    for (const [digit, lit] of Object.entries(DIGITS)) {
      const fourteen = FOURTEEN[digit]!
      expect(fourteen.filter((id) => ['h', 'i', 'j', 'k', 'l', 'm'].includes(id))).toEqual([])
      expect(fourteen.includes('g1')).toBe(fourteen.includes('g2'))
      expect(
        sorted(fourteen.map((id) => (id.startsWith('g') ? 'g' : id)).filter((id, i, all) => all.indexOf(id) === i)),
      ).toBe(lit)
    }
  })

  it('十四段 A–Z 都画得出、只用已定义的段；小写按大写画', () => {
    for (const ch of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ') {
      expect(hasSegmentGlyph(ch, 14)).toBe(true)
      expect(FOURTEEN[ch]!.every((id) => (FOURTEEN_IDS as readonly string[]).includes(id))).toBe(true)
      expect(sorted(litSegments(ch.toLowerCase(), 14))).toBe(sorted(FOURTEEN[ch]!))
    }
    expect(hasSegmentGlyph('A', 7)).toBe(false)
  })

  it('倾斜是绕基线的错切：底边不动，顶边右移 slant 个字高', () => {
    const flat = layoutSegments('8', 7, { slant: 0 }).cells[0]!.segments
    const lean = layoutSegments('8', 7, { slant: 0.2 }).cells[0]!.segments
    flat.forEach((seg, s) =>
      seg.points.forEach(([x, y], p) => {
        expect(lean[s]!.points[p]![0]).toBeCloseTo(x + (1 - y) * 0.2, 12)
        expect(lean[s]!.points[p]![1]).toBe(y)
      }),
    )
  })
})

describe('segment-glyphs：变值只切差异段', () => {
  const apply = (from: string, to: string, mode: SegmentMode) => {
    const width = Math.max(from.length, to.length)
    const cells = from
      .padStart(width)
      .split('')
      .map((ch) => new Set(litSegments(ch, mode)))
    for (const change of segmentDiff(from, to, mode)) {
      if (change.lit) cells[change.cell]!.add(change.id)
      else cells[change.cell]!.delete(change.id)
    }
    return cells.map(sorted)
  }

  for (const mode of [7, 14] as const)
    it(`${mode} 段：所有两位数对 a→b，套上差异后等于 b 的亮段；没变的位没有任何切换`, () => {
      const ids: readonly string[] = mode === 7 ? SEVEN_IDS : FOURTEEN_IDS
      for (let a = 0; a < 100; a += 1)
        for (let b = 0; b < 100; b += 7) {
          const from = String(a).padStart(2, '0')
          const to = String(b).padStart(2, '0')
          expect(apply(from, to, mode)).toEqual(to.split('').map((ch) => sorted(litSegments(ch, mode))))
          const diff = segmentDiff(from, to, mode)
          for (let cell = 0; cell < 2; cell += 1)
            if (from[cell] === to[cell]) expect(diff.filter((c) => c.cell === cell)).toEqual([])
          expect(diff.every((c) => ids.includes(c.id))).toBe(true)
        }
    })

  it('8→9 只切 e 一段；1→7 只切 a 一段', () => {
    expect(segmentDiff('8', '9', 7)).toEqual([{ cell: 0, id: 'e', lit: false }])
    expect(segmentDiff('1', '7', 7)).toEqual([{ cell: 0, id: 'a', lit: true }])
  })

  it('位数变化右对齐：9→10 是十位从空到 1、个位 9→0', () => {
    expect(segmentDiff('9', '10', 7)).toEqual([
      { cell: 0, id: 'b', lit: true },
      { cell: 0, id: 'c', lit: true },
      { cell: 1, id: 'e', lit: true },
      { cell: 1, id: 'g', lit: false },
    ])
  })
})
