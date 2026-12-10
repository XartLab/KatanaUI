// SPDX-License-Identifier: MIT
// AgentMap 的纯函数（#373 模块 B）：像素场的整理与画法选择、参与者坐标换算、名字标签的避让布局。不碰 DOM 与 React。
// 标签避让的规矩（能算的先算）：
// ① 首选放在圆点右边、上下居中；右边放不下（贴右边）就翻到左边；
// ② 跟已放好的标签压住了，先在同一侧上下错开一格、两格、三格（一格 = 标签高 + 间距），再换另一侧错开；
// ③ 每个候选都夹进地图边界（不出界）；候选先避开别人的圆点，避不开再只避标签；
// ④ 全部候选都压住，这个标签折叠：圆点照画，名字收进角上的「+N」；「+N」先占角，再重排一遍，保证它也不压别人；
// ⑤ 按调用方给的顺序依次放（顺序 = 优先级），同样的输入永远同样的输出；选中、悬停不改布局（免得指针一动标签乱跳）。
// 密度上限（agent-map-model.property.test.ts 守着）：
// - 可满足：把地图切成 (w + 2r + gap) × (h + spacing) 的槽，参与者落在槽的左缘、标签占满槽的时候，最多 slotCapacity 个，全部显示、一个不折；
// - 必然：任何输入下显示的标签数 ≤ packingBound（两根扫描线的面积论证：任一横线最多穿过 ⌊W'/w'⌋ 个、任一竖线最多穿过 ⌊H'/h'⌋ 个）。

import type { Severity } from '../../lib/severity.ts'

/** 像素格的状态：空闲、在跑、新改动、出错。 */
export type AgentCellState = 'idle' | 'running' | 'changed' | 'error'
export const AGENT_CELL_STATES: readonly AgentCellState[] = ['idle', 'running', 'changed', 'error']

/** 状态到语气（lib/severity）：空闲中性、在跑铬绿、新改动土黄、出错玫瑰茜红（Graphite 的三种信号色）。 */
export const AGENT_STATE_SEVERITY: Readonly<Record<AgentCellState, Severity>> = {
  idle: 'neutral',
  running: 'ok',
  changed: 'warn',
  error: 'danger',
}

/** 一格（列表写法）：网格单位的列、行与状态。 */
export type AgentCellPoint = { x: number; y: number; state: AgentCellState }
/** 像素场：二维状态网格（行优先，cells[y][x]），或 (x, y, state) 列表（没列出的格是 idle）。 */
export type AgentCells = readonly (readonly AgentCellState[])[] | readonly AgentCellPoint[]

/** 整理后的网格：codes[y * cols + x] 是 AGENT_CELL_STATES 的下标。 */
export type CellGrid = { cols: number; rows: number; codes: Uint8Array }

/** 格数超过它改用 canvas 画；以下用 SVG（每种状态一条 path，DOM 恒为 4 个节点）。64 × 64。 */
export const CANVAS_THRESHOLD = 4096
/** 网格每边最多多少格：超出的截掉（防呆，2048 × 2048 已经是 400 万格）。 */
export const MAX_SIDE = 2048

const CODE: Record<AgentCellState, number> = { idle: 0, running: 1, changed: 2, error: 3 }
const isState = (value: unknown): value is AgentCellState =>
  value === 'idle' || value === 'running' || value === 'changed' || value === 'error'
const toSide = (value: number | undefined) =>
  value !== undefined && Number.isFinite(value) ? Math.min(MAX_SIDE, Math.max(0, Math.floor(value))) : undefined

const isPointList = (cells: AgentCells): cells is readonly AgentCellPoint[] =>
  cells.length > 0 && !Array.isArray(cells[0])

/**
 * 把调用方给的像素场整理成定长网格。二维网格的列数取最长一行（短行补 idle），列表的列数、行数取 cols / rows，没给就取最大坐标 + 1。
 * 坐标不是有限数、越界、状态不认识的格丢掉；同一格出现多次，后面的算。
 */
export function normalizeCells(cells: AgentCells, cols?: number, rows?: number): CellGrid {
  if (cells.length === 0) {
    const c = toSide(cols) ?? 0
    const r = toSide(rows) ?? 0
    return { cols: c, rows: r, codes: new Uint8Array(c * r) }
  }
  if (isPointList(cells)) {
    let maxX = -1
    let maxY = -1
    for (const p of cells)
      if (Number.isFinite(p.x) && Number.isFinite(p.y)) {
        maxX = Math.max(maxX, Math.floor(p.x))
        maxY = Math.max(maxY, Math.floor(p.y))
      }
    const c = toSide(cols) ?? toSide(maxX + 1) ?? 0
    const r = toSide(rows) ?? toSide(maxY + 1) ?? 0
    const codes = new Uint8Array(c * r)
    for (const p of cells) {
      if (!Number.isFinite(p.x) || !Number.isFinite(p.y) || !isState(p.state)) continue
      const x = Math.floor(p.x)
      const y = Math.floor(p.y)
      if (x < 0 || y < 0 || x >= c || y >= r) continue
      codes[y * c + x] = CODE[p.state]
    }
    return { cols: c, rows: r, codes }
  }
  const grid = cells as readonly (readonly AgentCellState[])[]
  const c = toSide(cols) ?? toSide(grid.reduce((m, row) => Math.max(m, row.length), 0)) ?? 0
  const r = toSide(rows) ?? toSide(grid.length) ?? 0
  const codes = new Uint8Array(c * r)
  for (let y = 0; y < r && y < grid.length; y++) {
    const row = grid[y] ?? []
    for (let x = 0; x < c && x < row.length; x++) if (isState(row[x])) codes[y * c + x] = CODE[row[x]!]
  }
  return { cols: c, rows: r, codes }
}

/** 用 canvas 还是 SVG：格数超过 CANVAS_THRESHOLD 用 canvas。 */
export const fieldRenderer = (grid: CellGrid): 'svg' | 'canvas' =>
  grid.cols * grid.rows > CANVAS_THRESHOLD ? 'canvas' : 'svg'

/**
 * 每种状态一条 SVG path（方点，size 边长，pitch 点距，点在格子里居中）。同一行连着的同色格也是一个个方点，不合并：点阵签名要看得见缝。
 */
export function cellPaths(grid: CellGrid, pitch: number, size: number): Record<AgentCellState, string> {
  const parts: string[][] = [[], [], [], []]
  const inset = (pitch - size) / 2
  for (let y = 0; y < grid.rows; y++)
    for (let x = 0; x < grid.cols; x++) {
      const code = grid.codes[y * grid.cols + x]!
      parts[code]!.push(`M${x * pitch + inset} ${y * pitch + inset}h${size}v${size}h${-size}z`)
    }
  return {
    idle: parts[0]!.join(''),
    running: parts[1]!.join(''),
    changed: parts[2]!.join(''),
    error: parts[3]!.join(''),
  }
}

/** 各状态的格数（读屏摘要、计数用）。 */
export function cellCounts(grid: CellGrid): Record<AgentCellState, number> {
  const out = { idle: 0, running: 0, changed: 0, error: 0 }
  for (const code of grid.codes) out[AGENT_CELL_STATES[code]!] += 1
  return out
}

/** 网格坐标（可以是小数）换成地图像素：格子中心。夹进网格里；不是有限数返回 null。 */
export function cellCenter(x: number, y: number, grid: { cols: number; rows: number }, pitch: number) {
  if (!Number.isFinite(x) || !Number.isFinite(y) || grid.cols <= 0 || grid.rows <= 0) return null
  const cx = Math.min(grid.cols - 1, Math.max(0, x))
  const cy = Math.min(grid.rows - 1, Math.max(0, y))
  return { x: (cx + 0.5) * pitch, y: (cy + 0.5) * pitch }
}

// —— 标签避让 ——

export type Rect = { x: number; y: number; w: number; h: number }

/** 两个矩形之间不足 pad 就算相交（pad 为 0 时贴边不算相交）。 */
export const intersects = (a: Rect, b: Rect, pad = 0) =>
  a.x < b.x + b.w + pad && b.x < a.x + a.w + pad && a.y < b.y + b.h + pad && b.y < a.y + a.h + pad

/** 矩形在 [0, W] × [0, H] 里。 */
export const inside = (r: Rect, width: number, height: number, eps = 1e-9) =>
  r.x >= -eps && r.y >= -eps && r.x + r.w <= width + eps && r.y + r.h <= height + eps

/** 一个参与者的标签要放的东西：圆点中心（地图像素）与标签宽（量好的字宽 + 内边距）。 */
export type LabelInput = { id: string; x: number; y: number; w: number }

export type LabelLayoutOptions = {
  /** 地图宽高（像素）。 */
  width: number
  height: number
  /** 标签高。 */
  labelHeight: number
  /** 标签宽的上限（超长名字截断）。 */
  maxLabelWidth: number
  /** 圆点边缘到标签的距离。 */
  gap: number
  /** 两个标签之间至少留多少。 */
  spacing: number
  /** 圆点半径：标签尽量不压别人的圆点。 */
  dotRadius: number
  /** 上下最多错开几格。 */
  maxStagger: number
  /** 「+N」徽标的宽（按最大可能的 N 量，N 变了徽标不变宽）。 */
  overflowWidth: number
}

export type LabelSide = 'right' | 'left'
export type LabelPlacement = {
  id: string
  rect: Rect
  side: LabelSide
  /** 上下错开了几格（0 是居中，正数往下）；不为 0 时画一条引线。 */
  stagger: number
  /** 圆点中心。 */
  anchor: { x: number; y: number }
}
export type LabelLayout = {
  /** 显示的标签，按输入顺序。 */
  placed: LabelPlacement[]
  /** 折叠的标签：rect 是它的首选位置（悬停、聚焦时临时画在那里）。 */
  hidden: LabelPlacement[]
  /** 「+N」徽标：有折叠且放得下时才有。 */
  overflow: { count: number; rect: Rect } | null
}

/** 候选的次序：首选侧居中 → 首选侧错开 ±1 → 另一侧居中 → 另一侧 ±1 → 两侧 ±2 …… */
function candidateOrder(maxStagger: number, preferred: LabelSide): { side: LabelSide; stagger: number }[] {
  const other: LabelSide = preferred === 'right' ? 'left' : 'right'
  const out: { side: LabelSide; stagger: number }[] = [
    { side: preferred, stagger: 0 },
    ...(maxStagger >= 1
      ? [
          { side: preferred, stagger: 1 },
          { side: preferred, stagger: -1 },
        ]
      : []),
    { side: other, stagger: 0 },
    ...(maxStagger >= 1
      ? [
          { side: other, stagger: 1 },
          { side: other, stagger: -1 },
        ]
      : []),
  ]
  for (let k = 2; k <= maxStagger; k++)
    for (const side of [preferred, other]) out.push({ side, stagger: k }, { side, stagger: -k })
  return out
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))

function candidateRect(
  anchor: { x: number; y: number },
  w: number,
  side: LabelSide,
  stagger: number,
  o: LabelLayoutOptions,
): Rect {
  const h = o.labelHeight
  const reach = o.dotRadius + o.gap
  const x = side === 'right' ? anchor.x + reach : anchor.x - reach - w
  const y = anchor.y - h / 2 + stagger * (h + o.spacing)
  return { x: clamp(x, 0, o.width - w), y: clamp(y, 0, o.height - h), w, h }
}

const finiteOptions = (o: LabelLayoutOptions) =>
  [
    o.width,
    o.height,
    o.labelHeight,
    o.maxLabelWidth,
    o.gap,
    o.spacing,
    o.dotRadius,
    o.maxStagger,
    o.overflowWidth,
  ].every(Number.isFinite)

/** 一遍贪心：reserved 是先占好的矩形（「+N」）。 */
function placeOnce(inputs: readonly LabelInput[], o: LabelLayoutOptions, reserved: readonly Rect[]) {
  const placed: LabelPlacement[] = []
  const hidden: LabelPlacement[] = []
  const taken: Rect[] = [...reserved]
  const r = o.dotRadius
  const dots: Rect[] = inputs.map((a) => ({ x: a.x - r, y: a.y - r, w: 2 * r, h: 2 * r }))
  const fitsBox = o.labelHeight <= o.height
  inputs.forEach((input, index) => {
    const anchor = { x: input.x, y: input.y }
    const w = Math.max(0, Math.min(input.w, o.maxLabelWidth, o.width))
    const reach = r + o.gap
    const preferred: LabelSide = input.x + reach + w <= o.width ? 'right' : 'left'
    const order = candidateOrder(Math.max(0, Math.floor(o.maxStagger)), preferred)
    const rects = order.map((c) => ({ ...c, rect: candidateRect(anchor, w, c.side, c.stagger, o) }))
    const free = (rect: Rect) => fitsBox && w > 0 && taken.every((t) => !intersects(rect, t, o.spacing))
    const clearOfDots = (rect: Rect) => dots.every((d, j) => j === index || !intersects(rect, d))
    const pick = rects.find((c) => free(c.rect) && clearOfDots(c.rect)) ?? rects.find((c) => free(c.rect))
    if (pick) {
      taken.push(pick.rect)
      placed.push({ id: input.id, rect: pick.rect, side: pick.side, stagger: pick.stagger, anchor })
    } else hidden.push({ id: input.id, rect: rects[0]!.rect, side: rects[0]!.side, stagger: 0, anchor })
  })
  return { placed, hidden }
}

/**
 * 标签避让布局：全部显示的标签都在 [0, width] × [0, height] 里，两两之间至少隔 spacing；放不下的折进「+N」。纯函数。
 * 圆点坐标不是有限数的参与者不参加（由调用方先滤掉）。
 */
export function layoutLabels(inputs: readonly LabelInput[], options: LabelLayoutOptions): LabelLayout {
  const valid = inputs.filter((a) => Number.isFinite(a.x) && Number.isFinite(a.y) && Number.isFinite(a.w))
  if (!finiteOptions(options) || options.width <= 0 || options.height <= 0) {
    const hidden = valid.map((a) => ({
      id: a.id,
      rect: { x: 0, y: 0, w: 0, h: 0 },
      side: 'right' as const,
      stagger: 0,
      anchor: { x: a.x, y: a.y },
    }))
    return { placed: [], hidden, overflow: null }
  }
  const first = placeOnce(valid, options, [])
  if (first.hidden.length === 0) return { ...first, overflow: null }
  // 有折叠：「+N」占一个角（压住第一遍标签最少的那个，平手按 右下、左下、右上、左上），再重排一遍。
  const ow = Math.min(options.overflowWidth, options.width)
  const oh = options.labelHeight
  if (ow <= 0 || oh > options.height) return { ...first, overflow: null }
  const corners: Rect[] = [
    { x: options.width - ow, y: options.height - oh, w: ow, h: oh },
    { x: 0, y: options.height - oh, w: ow, h: oh },
    { x: options.width - ow, y: 0, w: ow, h: oh },
    { x: 0, y: 0, w: ow, h: oh },
  ]
  const cost = (c: Rect) => first.placed.filter((p) => intersects(p.rect, c, options.spacing)).length
  const corner = corners.reduce((best, c) => (cost(c) < cost(best) ? c : best))
  const second = placeOnce(valid, options, [corner])
  return { ...second, overflow: { count: second.hidden.length, rect: corner } }
}

/**
 * 可满足的密度：宽 w + 2·dotRadius + gap、高 h + spacing 的槽能排几个。参与者的圆点贴着槽的左缘、标签放在右边正好占满槽的余下部分时，
 * 不超过这个数就全部显示、一个不折（2·dotRadius + gap ≥ spacing 时）。
 */
export function slotCapacity(width: number, height: number, w: number, o: LabelLayoutOptions) {
  const slotW = w + 2 * o.dotRadius + o.gap
  const slotH = o.labelHeight + o.spacing
  if (width <= 0 || height <= 0 || w <= 0 || o.labelHeight <= 0) return 0
  return Math.floor(width / slotW) * Math.floor((height + o.spacing) / slotH)
}

/**
 * 必然的上限：两两至少隔 spacing、宽至少 minW、高 h 的标签，在 W × H 里最多能放几个。
 * 每个标签向四周各扩 spacing / 2 后互不相交，落在 (W + s) × (H + s) 里；任一横线最多穿过 ⌊(W + s) / (minW + s)⌋ 个，
 * 对高积分得 N·(h + s) ≤ (H + s)·⌊…⌋；竖线同理；取两者的小者。
 */
export function packingBound(width: number, height: number, minW: number, h: number, spacing: number) {
  const W = width + spacing
  const H = height + spacing
  const w = minW + spacing
  const hh = h + spacing
  if (w <= 0 || hh <= 0) return Infinity
  return Math.floor(Math.min((Math.floor(W / w) * H) / hh, (Math.floor(H / hh) * W) / w))
}
