// SPDX-License-Identifier: MIT
// 七段字形表与段的几何移植自 XartLab/design-pipeline（同组织，MIT）skill/tools/template-bank/segments.cjs，d65bff7（segment-glyphs.test.ts 快照对账）；
// 十四段的表与斜段几何是我们加的（数字的亮段与七段一致，g 拆成 g1 / g2）。坐标以字高 H 为 1，x 向右、y 向下。

export type SegmentMode = 7 | 14
export type SegmentPoint = [number, number]

export type SegmentShape = {
  /** Digit width / H. */
  width: number
  /** Vertical segment thickness / H. */
  stem: number
  /** Horizontal segment thickness / H. */
  bar: number
  /** Gap between neighbouring segments / H. */
  gap: number
  /** tan of the lean, positive leans right. */
  slant: number
  /** Ink gap between glyphs / H. */
  space: number
  /** Side of a colon or point dot / H. */
  dot: number
}

/** segments.cjs 的默认参数。 */
export const SEGMENT_DEFAULTS: Readonly<SegmentShape> = Object.freeze({
  width: 0.6,
  stem: 0.14,
  bar: 0.11,
  gap: 0.02,
  slant: 0,
  space: 0.1,
  dot: 0.13,
})

export type SegmentPreset = 'lcd' | 'emissive'

/**
 * EVA 读数的两套量出来的数（design-pipeline 模板库 type.eva-segment-readout，#488）：矩形直切段，前倾 0.75°。
 * lcd：浅灰底黑段，字宽 0.55、竖段 0.138、横段 0.102、字距 0.087；emissive：黑底绿段，字宽 0.82、字距 0.37（段厚同 lcd）。
 */
export const SEGMENT_PRESETS: Readonly<Record<SegmentPreset, Readonly<SegmentShape>>> = Object.freeze({
  lcd: Object.freeze({
    width: 0.55,
    stem: 0.138,
    bar: 0.102,
    gap: 0.02,
    slant: Math.tan((0.75 * Math.PI) / 180),
    space: 0.087,
    dot: 0.12,
  }),
  emissive: Object.freeze({
    width: 0.82,
    stem: 0.138,
    bar: 0.102,
    gap: 0.02,
    slant: Math.tan((0.75 * Math.PI) / 180),
    space: 0.37,
    dot: 0.12,
  }),
})

/** 七段表，与原版一字不差。 */
export const SEVEN: Readonly<Record<string, string>> = Object.freeze({
  0: 'abcdef',
  1: 'bc',
  2: 'abged',
  3: 'abgcd',
  4: 'fgbc',
  5: 'afgcd',
  6: 'afgedc',
  7: 'abc',
  8: 'abcdefg',
  9: 'abcdfg',
  '-': 'g',
  ' ': '',
  _: 'd',
})

export const SEVEN_IDS = ['a', 'b', 'c', 'd', 'e', 'f', 'g'] as const
/** 十四段：g 拆成 g1（左）/ g2（右）；h、j 上半两条斜段，i 上半中竖；k、m 下半两条斜段，l 下半中竖。 */
export const FOURTEEN_IDS = ['a', 'b', 'c', 'd', 'e', 'f', 'g1', 'g2', 'h', 'i', 'j', 'k', 'l', 'm'] as const

// prettier-ignore
export const FOURTEEN: Readonly<Record<string, readonly string[]>> = Object.freeze({
  0: ['a', 'b', 'c', 'd', 'e', 'f'], 1: ['b', 'c'], 2: ['a', 'b', 'g1', 'g2', 'e', 'd'], 3: ['a', 'b', 'g1', 'g2', 'c', 'd'],
  4: ['f', 'g1', 'g2', 'b', 'c'], 5: ['a', 'f', 'g1', 'g2', 'c', 'd'], 6: ['a', 'f', 'g1', 'g2', 'e', 'd', 'c'], 7: ['a', 'b', 'c'],
  8: ['a', 'b', 'c', 'd', 'e', 'f', 'g1', 'g2'], 9: ['a', 'b', 'c', 'd', 'f', 'g1', 'g2'],
  A: ['a', 'b', 'c', 'e', 'f', 'g1', 'g2'], B: ['a', 'b', 'c', 'd', 'g2', 'i', 'l'], C: ['a', 'd', 'e', 'f'], D: ['a', 'b', 'c', 'd', 'i', 'l'],
  E: ['a', 'd', 'e', 'f', 'g1'], F: ['a', 'e', 'f', 'g1'], G: ['a', 'c', 'd', 'e', 'f', 'g2'], H: ['b', 'c', 'e', 'f', 'g1', 'g2'],
  I: ['a', 'd', 'i', 'l'], J: ['b', 'c', 'd', 'e'], K: ['e', 'f', 'g1', 'j', 'm'], L: ['d', 'e', 'f'], M: ['b', 'c', 'e', 'f', 'h', 'j'],
  N: ['b', 'c', 'e', 'f', 'h', 'm'], O: ['a', 'b', 'c', 'd', 'e', 'f'], P: ['a', 'b', 'e', 'f', 'g1', 'g2'], Q: ['a', 'b', 'c', 'd', 'e', 'f', 'm'],
  R: ['a', 'b', 'e', 'f', 'g1', 'g2', 'm'], S: ['a', 'c', 'd', 'f', 'g1', 'g2'], T: ['a', 'i', 'l'], U: ['b', 'c', 'd', 'e', 'f'],
  V: ['e', 'f', 'k', 'j'], W: ['b', 'c', 'e', 'f', 'k', 'm'], X: ['h', 'j', 'k', 'm'], Y: ['h', 'j', 'l'], Z: ['a', 'd', 'j', 'k'],
  '-': ['g1', 'g2'], ' ': [], _: ['d'], '+': ['g1', 'g2', 'i', 'l'], '/': ['j', 'k'], '*': ['g1', 'g2', 'h', 'i', 'j', 'k', 'l', 'm'],
})

/** 冒号与小数点：不占一个字格，画成方点。 */
const isDot = (ch: string) => ch === ':' || ch === '.'

const glyphKey = (ch: string, mode: SegmentMode) => (mode === 14 ? ch.toUpperCase() : ch)

/** 这个字符能不能画（冒号、小数点两种都能）。 */
export const hasSegmentGlyph = (ch: string, mode: SegmentMode): boolean =>
  isDot(ch) || Object.hasOwn(mode === 7 ? SEVEN : FOURTEEN, glyphKey(ch, mode))

/** 一个字符亮哪些段；画不出的字符当空格。 */
export function litSegments(ch: string, mode: SegmentMode): ReadonlySet<string> {
  if (mode === 7) {
    const lit = SEVEN[ch]
    return new Set(lit === undefined ? [] : lit.split(''))
  }
  return new Set(FOURTEEN[glyphKey(ch, mode)] ?? [])
}

type Rect = [number, number, number, number]

/** 原版 boxes()：七段的矩形（单位字高）。 */
export function sevenBoxes(w: number, o: SegmentShape): Record<(typeof SEVEN_IDS)[number], Rect> {
  const { stem, bar, gap } = o
  const mid = 0.5
  const upper = [gap, mid - gap / 2]
  const lower = [mid + gap / 2, 1 - gap]
  return {
    a: [stem + gap, 0, w - stem - gap, bar],
    g: [stem + gap, mid - bar / 2, w - stem - gap, mid + bar / 2],
    d: [stem + gap, 1 - bar, w - stem - gap, 1],
    f: [0, upper[0]!, stem, upper[1]!],
    b: [w - stem, upper[0]!, w, upper[1]!],
    e: [0, lower[0]!, stem, lower[1]!],
    c: [w - stem, lower[0]!, w, lower[1]!],
  }
}

const rectPoly = ([x0, y0, x1, y1]: Rect): SegmentPoint[] => [
  [x0, y0],
  [x1, y0],
  [x1, y1],
  [x0, y1],
]

/** 十四段的多边形（未倾斜，单位字高）。斜段是从格角到格角、横向厚 stem 的平行四边形。 */
export function fourteenPolys(w: number, o: SegmentShape): Record<string, SegmentPoint[]> {
  const { stem, bar, gap } = o
  const s = sevenBoxes(w, o)
  const mid = 0.5
  const cx = w / 2
  const inner = (y0: number, y1: number) => ({ l: stem + gap, r: w - stem - gap, y0, y1 })
  const up = inner(bar + gap, mid - bar / 2 - gap)
  const lo = inner(mid + bar / 2 + gap, 1 - bar - gap)
  const half = stem / 2
  const diag = (x0: number, y0: number, x1: number, y1: number): SegmentPoint[] => [
    [x0, y0],
    [x0 + stem * Math.sign(x1 - x0), y0],
    [x1, y1],
    [x1 - stem * Math.sign(x1 - x0), y1],
  ]
  return {
    a: rectPoly(s.a),
    b: rectPoly(s.b),
    c: rectPoly(s.c),
    d: rectPoly(s.d),
    e: rectPoly(s.e),
    f: rectPoly(s.f),
    g1: rectPoly([s.g[0], s.g[1], cx - gap / 2, s.g[3]]),
    g2: rectPoly([cx + gap / 2, s.g[1], s.g[2], s.g[3]]),
    i: rectPoly([cx - half, up.y0, cx + half, up.y1]),
    l: rectPoly([cx - half, lo.y0, cx + half, lo.y1]),
    h: diag(up.l, up.y0, cx - half - gap, up.y1),
    j: diag(up.r, up.y0, cx + half + gap, up.y1),
    k: diag(cx - half - gap, lo.y0, lo.l, lo.y1),
    m: diag(cx + half + gap, lo.y0, lo.r, lo.y1),
  }
}

export type SegmentCell = {
  char: string
  /** Left edge of the cell in H units, before the lean. */
  pen: number
  /** points: leaned, in the string's frame; local: the cell's own unit box, before the lean. */
  segments: { id: string; points: SegmentPoint[]; local: SegmentPoint[]; lit: boolean }[]
}

/** 排一串字：每格每段的多边形（已倾斜，单位字高，左缘 0、顶 0）与总宽。 */
export function layoutSegments(
  text: string,
  mode: SegmentMode,
  shape: Partial<SegmentShape> = {},
): { cells: SegmentCell[]; width: number } {
  const o: SegmentShape = { ...SEGMENT_DEFAULTS, ...shape }
  const w = o.width
  const lean = ([px, py]: SegmentPoint, pen: number): SegmentPoint => [pen + px + (1 - py) * o.slant, py]
  const cells: SegmentCell[] = []
  let pen = 0
  for (const ch of text) {
    if (isDot(ch)) {
      const s = o.dot
      const ys =
        ch === ':'
          ? [
              [1 / 3 - s / 2, 1 / 3 + s / 2],
              [2 / 3 - s / 2, 2 / 3 + s / 2],
            ]
          : [[1 - s, 1]]
      cells.push({
        char: ch,
        pen,
        segments: ys.map(([t, b], index) => {
          const local = rectPoly([0, t!, s, b!])
          return { id: `dot${index}`, points: local.map((p) => lean(p, pen)), local, lit: true }
        }),
      })
      pen += s + o.space
      continue
    }
    const lit = litSegments(ch, mode)
    const polys: Record<string, SegmentPoint[]> =
      mode === 7
        ? Object.fromEntries(Object.entries(sevenBoxes(w, o)).map(([id, box]) => [id, rectPoly(box)]))
        : fourteenPolys(w, o)
    const order = mode === 7 ? Object.keys(polys) : FOURTEEN_IDS
    cells.push({
      char: ch,
      pen,
      segments: order.map((id) => ({
        id,
        points: polys[id]!.map((p) => lean(p, pen)),
        local: polys[id]!,
        lit: lit.has(id),
      })),
    })
    pen += w + o.space
  }
  return { cells, width: Math.max(0, pen - o.space) }
}

/**
 * 原版 set() 的输出：亮段与暗段各一条 path，一位小数（只为与原版对账；组件按段渲染）。
 * x、y 是左缘与基线（anchor start）。
 */
export function sevenSegmentPaths(
  text: string,
  opts: Partial<SegmentShape> & { x?: number; y?: number; height: number; anchor?: 'start' | 'middle' | 'end' },
): { lit: string; off: string; width: number } {
  const { x = 0, y = 0, height, anchor = 'start', ...shape } = opts
  const slant = shape.slant ?? SEGMENT_DEFAULTS.slant
  const { cells, width } = layoutSegments(text, 7, shape)
  const left = anchor === 'start' ? 0 : anchor === 'middle' ? -width / 2 : -width
  // 与原版同一个运算次序（先 pen + left，再加倾斜后的 x），一位小数的舍入才逐字一致。
  const poly = (pen: number, points: SegmentPoint[]) => {
    const pt = ([px, py]: SegmentPoint) =>
      `${(x + (pen + left + (px + (1 - py) * slant)) * height).toFixed(1)} ${(y - (1 - py) * height).toFixed(1)}`
    return `M${pt(points[0]!)}L${pt(points[1]!)}L${pt(points[2]!)}L${pt(points[3]!)}Z`
  }
  const segs = cells.flatMap((cell) => cell.segments.map((s) => ({ ...s, points: s.local, pen: cell.pen })))
  return {
    lit: segs
      .filter((s) => s.lit)
      .map((s) => poly(s.pen, s.points))
      .join(''),
    off: segs
      .filter((s) => !s.lit)
      .map((s) => poly(s.pen, s.points))
      .join(''),
    width: width * height,
  }
}

export type SegmentChange = { cell: number; id: string; lit: boolean }

/**
 * 两串之间要切换的段（右对齐比较，短的一串左边补空格）：只列亮灭不同的段，次序是从左到右、格内按段表次序。
 * 冒号与小数点永远亮，换位置时按整格比较。
 */
export function segmentDiff(previous: string, next: string, mode: SegmentMode): SegmentChange[] {
  const a = Array.from(previous)
  const b = Array.from(next)
  const n = Math.max(a.length, b.length)
  const pad = (list: string[]) => [...Array.from({ length: n - list.length }, () => ' '), ...list]
  const pa = pad(a)
  const pb = pad(b)
  const ids = mode === 7 ? SEVEN_IDS : FOURTEEN_IDS
  const changes: SegmentChange[] = []
  for (let cell = 0; cell < n; cell += 1) {
    const before = pa[cell]!
    const after = pb[cell]!
    if (isDot(before) || isDot(after)) {
      if (before !== after) changes.push({ cell, id: '*', lit: isDot(after) })
      continue
    }
    const was = litSegments(before, mode)
    const now = litSegments(after, mode)
    for (const id of ids) if (was.has(id) !== now.has(id)) changes.push({ cell, id, lit: now.has(id) })
  }
  return changes
}
