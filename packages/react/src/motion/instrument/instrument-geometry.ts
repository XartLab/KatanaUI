// SPDX-License-Identifier: MIT
// 显示器图形件（#488）的几何：刻度、十字场、蜂窝、扇区、同步条、迹线、畸变场、闪烁节拍。全是纯函数，属性测试守着（instrument-geometry.property.test.ts）。
// 数取自 Ibelick 的 extract-taste 画板（028 帧量出）与用户手搭的画板 canvas-reference.html。

/** 2s 与 3s 的一帧（24fps 的两帧、三帧）。 */
export const FRAME_2S = 83
export const FRAME_3S = 125
/** 警报闪：一帧亮一帧灭。 */
export const FRAME_1S = 42

export type Tick = { value: number; at: number; kind: 'major' | 'minor'; label?: string }

export type TickOptions = { from: number; to: number; step: number; majorEvery: number; labelEvery: number }

const decimalsOf = (n: number) => {
  const text = String(n)
  const dot = text.indexOf('.')
  return dot < 0 || text.includes('e') ? 0 : text.length - dot - 1
}

/** +10、−10、±0；pad 补足位数（α-01 这种编号）。 */
export function formatOffset(value: number, pad = 0, decimals = 0): string {
  const body = Math.abs(value)
    .toFixed(decimals)
    .padStart(pad + (decimals ? decimals + 1 : 0), '0')
  if (Number(body) === 0) return `±${body}`
  return value > 0 ? `+${body}` : `-${body}`
}

/** 一条刻度尺上的刻度：从 from 起每 step 一格，at 是 0–1 的位置。大刻度与数字按值对齐：值是 step × majorEvery 的整数倍才是大刻度，是 step × labelEvery 的整数倍才写数字（0 不写）；from 不在倍数上时（5 到 105）数字照样落在 +10、+20 上。 */
export function tickMarks({ from, to, step, majorEvery, labelEvery }: TickOptions): Tick[] {
  const span = to - from
  if (!(Number.isFinite(span) && Number.isFinite(step)) || step <= 0 || span < 0) return []
  if (span === 0) return [{ value: from, at: 0, kind: 'major' }]
  const count = Math.floor(span / step + 1e-9)
  const decimals = Math.max(decimalsOf(step), decimalsOf(from))
  const major = Math.max(1, Math.round(majorEvery))
  const every = Math.max(0, Math.round(labelEvery))
  return Array.from({ length: count + 1 }, (_, i) => {
    const value = Number((from + i * step).toFixed(decimals))
    const k = Math.round(value / step)
    const tick: Tick = { value, at: (i * step) / span, kind: k % major === 0 ? 'major' : 'minor' }
    if (every > 0 && k % every === 0) tick.label = formatOffset(value, 0, decimals)
    return tick
  })
}

export type CrossVariant = 'double' | 'grid'
export type Cross = { x: number; y: number; row: number; column: number; tall: boolean }
export type CrossFieldOptions = {
  width: number
  height: number
  rows: number
  cols: number
  stagger: number
  variant: CrossVariant
}
export type CrossField = {
  crosses: Cross[]
  colPitch: number
  rowPitch: number
  armX: number
  armY: number
  tallColumns: number[]
}

/** 双线十字：横臂半长 0.24 列距、竖臂半长 0.6 行距（028 帧：列距 170、横臂 41；行距 59、竖臂 35）。 */
export const DOUBLE_ARM_X = 0.24
export const DOUBLE_ARM_Y = 0.6
/** 双线十字的行距 = 场高 / (行数 + 0.85)：三行时 59 / 226（028 帧）。 */
export const DOUBLE_ROW_SPAN = 0.85
/** 网格小十字的半臂（px，原片 14px 的十字）。 */
export const GRID_ARM = 7

/**
 * 十字场：rows × cols 的格，奇数行横移 stagger 个列距。double（双线十字、交错，028 帧）的行收在场的中间；grid（小十字，原片 s/001）铺满，
 * 每隔一列是贯穿的高线。场边露出一半的十字也排进来（由容器裁掉）。column 是相对场中线的列号：中线上是 0，左负右正。
 */
export function crossField({ width, height, rows, cols, stagger, variant }: CrossFieldOptions): CrossField {
  const r = Math.max(1, Math.round(rows))
  const c = Math.max(1, Math.round(cols))
  const colPitch = width / c
  const rowPitch = variant === 'double' ? height / (r + DOUBLE_ROW_SPAN) : height / r
  const top = variant === 'double' ? (height - (r - 1) * rowPitch) / 2 : rowPitch / 2
  const armX = variant === 'double' ? DOUBLE_ARM_X * colPitch : GRID_ARM
  const armY = variant === 'double' ? DOUBLE_ARM_Y * rowPitch : GRID_ARM
  const shift = stagger - Math.floor(stagger)
  const crosses: Cross[] = []
  const tallColumns: number[] = []
  if (variant === 'grid') for (let k = 1; k < c; k += 2) tallColumns.push((k + 0.5) * colPitch)
  for (let row = 0; row < r; row += 1) {
    const offset = row % 2 === 1 ? shift * colPitch : 0
    const y = top + row * rowPitch
    for (let k = -1; k <= c; k += 1) {
      const x = (k + 0.5) * colPitch + offset
      if (x + armX <= 0 || x - armX >= width) continue
      const column = Math.floor((x - width / 2) / colPitch + 1e-9)
      crosses.push({ x, y, row, column, tall: variant === 'grid' && offset === 0 && k % 2 === 1 && k < c })
    }
  }
  return { crosses, colPitch, rowPitch, armX, armY, tallColumns }
}

const GREEK = 'αβγδεζηθικλμνξοπρστυφχψω'

/** 默认编号：行用希腊字母，列用 ±00 两位（α-01、β±00）。 */
export const crossLabel = (row: number, column: number) => `${GREEK[row % GREEK.length]}${formatOffset(column, 2)}`

/** 双线十字：竖、横各两条线隔 gap，交叉处的小方格里不画线，读成空心加号（028 帧）。 */
export function doubleCrossPath({ x, y }: { x: number; y: number }, armX: number, armY: number, gap: number): string {
  const h = gap / 2
  const v = (cx: number) => `M${cx} ${y - armY}V${y - h}M${cx} ${y + h}V${y + armY}`
  const w = (cy: number) => `M${x - armX} ${cy}H${x - h}M${x + h} ${cy}H${x + armX}`
  return v(x - h) + v(x + h) + w(y - h) + w(y + h)
}

/** 网格十字：普通的是 14px 的加号；落在高线上的是高线两边各一道 20px 的短竖线、一道 32px 的横线（原片 s/001 放大量的）。 */
export function gridCrossPath({ x, y, tall }: Cross): string {
  if (!tall) return `M${x - GRID_ARM} ${y}H${x + GRID_ARM}M${x} ${y - GRID_ARM}V${y + GRID_ARM}`
  return `M${x - 6} ${y - 10}V${y + 10}M${x + 6} ${y - 10}V${y + 10}M${x - 16} ${y}H${x + 16}`
}

export type Hex = { x: number; y: number; row: number; col: number }

/** 尖顶六边形密铺：列距 √3·R，行距 1.5·R，奇数行右移半个列距；铺满 width × height（边上露出的也算）。 */
export function hexGrid(width: number, height: number, radius: number): Hex[] {
  const R = Math.max(1, radius)
  const w = Math.sqrt(3) * R
  const out: Hex[] = []
  const rows = Math.ceil(height / (1.5 * R)) + 1
  const cols = Math.ceil(width / w) + 1
  for (let row = 0; row < rows; row += 1)
    for (let col = 0; col < cols; col += 1) out.push({ x: col * w + (row % 2 ? w / 2 : 0), y: row * 1.5 * R, row, col })
  return out
}

/** 六边形的六个顶点（尖顶：第一个顶点在 30°），r 比格半径小一点留缝。 */
export function hexPoints(x: number, y: number, r: number): [number, number][] {
  return Array.from({ length: 6 }, (_, i) => {
    const a = (Math.PI / 3) * i + Math.PI / 6
    return [x + r * Math.cos(a), y + r * Math.sin(a)]
  })
}

/** 固定种子的均匀随机（mulberry32），同种子同序列。 */
export function seeded(seed: number): () => number {
  let s = Math.floor(seed) >>> 0 || 0x9e3779b9
  return () => {
    s = (s + 0x6d2b79f5) >>> 0
    let t = s
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export type HexOrigin = 'left' | 'center'

/** 每格亮起的先后（按帧数）：left 从左往右推、前沿参差 4 格；center 由中心往外一圈圈。 */
export function hexOrder(
  cells: readonly Hex[],
  origin: HexOrigin,
  seed: number,
  width: number,
  height: number,
  radius: number,
): number[] {
  const rand = seeded(seed)
  const w = Math.sqrt(3) * Math.max(1, radius)
  return cells.map((cell) => {
    const jitter = rand()
    if (origin === 'left') return Math.floor(cell.x / w + jitter * 4)
    return Math.floor(Math.hypot(cell.x - width / 2, cell.y - height / 2) / w + jitter * 1.5)
  })
}

export type Sector = {
  angle: number
  points: [number, number][]
  rungs: [number, number, number, number][]
  lanes: [number, number, number, number][]
}

/** 扇区的内外半径（盘半径的比例）与张角：内端半宽 0.065、外端半宽 0.21（028 帧量的，外端约 24°）。 */
export const SECTOR_INNER = 0.15
export const SECTOR_HALF_IN = 0.065
export const SECTOR_HALF_OUT = 0.21
export const SECTOR_RUNGS = 7

/**
 * n 个扇区，从 start 度起等分 360°，每个是一块梯形：沿长轴七档横格、三条纵道（028 帧右边）。
 * 坐标以盘心为原点、x 向右、y 向下，半径 radius。
 */
export function sectors(count: number, radius: number, start: number): Sector[] {
  const n = Math.max(1, Math.round(count))
  const r0 = SECTOR_INNER * radius
  const r1 = radius
  const rot = (x: number, y: number, a: number): [number, number] => [
    x * Math.cos(a) - y * Math.sin(a),
    x * Math.sin(a) + y * Math.cos(a),
  ]
  return Array.from({ length: n }, (_, i) => {
    const angle = start + (360 / n) * i
    const a = (angle * Math.PI) / 180
    const half = (x: number) => (SECTOR_HALF_IN + ((x - r0) / (r1 - r0)) * (SECTOR_HALF_OUT - SECTOR_HALF_IN)) * radius
    const local: [number, number][] = [
      [r0, -half(r0)],
      [r1, -half(r1)],
      [r1, half(r1)],
      [r0, half(r0)],
    ]
    const rungs = Array.from({ length: SECTOR_RUNGS - 1 }, (_, k) => {
      const x = r0 + ((k + 1) * (r1 - r0)) / SECTOR_RUNGS
      const [ax, ay] = rot(x, -half(x), a)
      const [bx, by] = rot(x, half(x), a)
      return [ax, ay, bx, by] as [number, number, number, number]
    })
    const lanes = [-1 / 3, 1 / 3].map((share) => {
      const [ax, ay] = rot(r0, half(r0) * share, a)
      const [bx, by] = rot(r1, half(r1) * share, a)
      return [ax, ay, bx, by] as [number, number, number, number]
    })
    return { angle, points: local.map(([x, y]) => rot(x, y, a)), rungs, lanes }
  })
}

/** 同心环的半径：从 inner 到 outer 等距 count 圈。 */
export function ringRadii(count: number, inner: number, outer: number): number[] {
  const n = Math.max(1, Math.round(count))
  if (n === 1) return [outer]
  return Array.from({ length: n }, (_, i) => inner + ((outer - inner) * i) / (n - 1))
}

export type SyncBar = { column: number; index: number; points: [number, number][] }

/** 同步条：宽 62、上抬 40、厚 14、条距 27（canvas-reference 的 sync 画板）；后面几列短一截、低 110。 */
export const SYNC_BAR = { width: 62, rise: 40, thickness: 14, pitch: 27, columnPitch: 80, drop: 110 } as const

/** 一列列斜条从下往上叠，按亮起的先后排（第一列从下往上，再第二列…）。高度 height 是整块的高。 */
export function syncBars(columns: readonly number[], height: number): SyncBar[] {
  const { width, rise, thickness, pitch, columnPitch } = SYNC_BAR
  const out: SyncBar[] = []
  columns.forEach((count, column) => {
    const x = 20 + column * columnPitch
    for (let index = 0; index < Math.max(0, Math.round(count)); index += 1) {
      const y = height - 30 - index * pitch
      out.push({
        column,
        index,
        points: [
          [x, y],
          [x + width, y - rise],
          [x + width, y - rise + thickness],
          [x, y + thickness],
        ],
      })
    }
  })
  return out
}

/** 一轮里第 frame 帧亮几条：每帧两条，满了停 16 帧再从头（canvas-reference 的 sync 画板）。 */
export const syncVisible = (frame: number, total: number) =>
  total <= 0 ? 0 : Math.min(total, ((frame * 2) % (total + 16)) | 0)

/** 闪烁：30 帧一轮，前 18 帧一亮一灭，后 12 帧常亮（canvas-reference 的 blink 画板）。 */
export const blinkOn = (frame: number) => {
  const k = ((frame % 30) + 30) % 30
  return k >= 18 || k % 2 === 0
}

export type TraceKind = 'jitter' | 'burst' | 'wave'

const hashNoise = (x: number) => {
  const s = Math.sin(x * 12.9898) * 43758.5453
  return s - Math.floor(s)
}
/** 平滑的值噪声，输出 [-0.5, 0.5]。 */
const smoothNoise = (x: number) => {
  const i = Math.floor(x)
  const f = x - i
  const u = f * f * (3 - 2 * f)
  return hashNoise(i) * (1 - u) + hashNoise(i + 1) * u - 0.5
}

/** 迹线最大偏移 = 列宽的这一份（三种都不越过）。 */
export const TRACE_REACH = 0.42

/** 一条迹线在纵向位置 u（像素 / 高）处的横向偏移，单位是列宽；|值| ≤ TRACE_REACH。 */
export function traceOffset(kind: TraceKind, u: number, seed: number): number {
  if (kind === 'wave') return Math.sin(u * 12 + seed) * 0.2
  const fine = smoothNoise(u * 90 + seed * 7.1) * 0.12
  if (kind === 'jitter') return fine + smoothNoise(u * 12 + seed) * 0.1
  // 突发：每 1.25 个高度来一团，团里是高频的大幅尖刺（原片 s/008 的第二道）。
  const phase = u * 0.8 + seed * 0.37
  const burst = Math.exp(-(((phase - Math.floor(phase) - 0.5) * 7) ** 2))
  const spike = (hashNoise(Math.floor(u * 260) + seed * 17) - 0.5) * 0.7 * burst
  return Math.max(-TRACE_REACH, Math.min(TRACE_REACH, fine * (1 + burst) + spike))
}

/** 各通道的迹线种类：抖动、突发、抖动、正弦一轮，按种子转一个起点（原片 s/008：一条平滑的正弦，其余是抖的，其中一条有突发）。 */
export const traceKinds = (count: number, seed: number): TraceKind[] => {
  const kinds: TraceKind[] = ['jitter', 'burst', 'jitter', 'wave']
  const start = Math.floor(seeded(seed)() * kinds.length)
  return Array.from({ length: count }, (_, i) => kinds[(i + start) % kinds.length]!)
}

export type Pit = { x: number; y: number; depth: number; sx: number; sy: number }

/**
 * 坑在第 frame 帧的位置（份数坐标）：两两一对，一个在零线上方、一个在下方、横向错开一点，两坑之间的线在零线上收成一个腰（原片 s/016）。
 * 各对在横向上分开（第 k 对在 0.1 + 0.8 × (k + 0.5) / 对数 附近），坑不叠在一起。各自沿小椭圆走，一圈 360 帧（2s 步进下 30 秒）。深度 0.93–0.985：小于 1，线只被推开、坑里空着，不切出闭合的圈。
 */
export function pitsAt(count: number, seed: number, frame: number): Pit[] {
  const rand = seeded(seed)
  const out: Pit[] = []
  const n = Math.max(0, Math.round(count))
  const pairs = Math.ceil(n / 2)
  let pairX = 0.5
  for (let i = 0; i < n; i += 1) {
    if (i % 2 === 0) pairX = 0.1 + (0.8 * (i / 2 + 0.5)) / pairs + ((rand() - 0.5) * 0.16) / pairs
    const phase = rand() * Math.PI * 2
    const t = (frame / 360) * Math.PI * 2 * (i % 2 ? -1 : 1) + phase
    const above = i % 2 === 0 ? -1 : 1
    out.push({
      x: pairX + above * 0.015 + 0.05 * Math.cos(t),
      y: 0.5 + above * 0.24 + 0.04 * Math.sin(t),
      depth: 0.93 + rand() * 0.055,
      sx: (0.11 + rand() * 0.05) / Math.sqrt(pairs),
      sy: 0.15 + rand() * 0.05,
    })
  }
  return out
}

/** 畸变场（份数坐标）：h = x − Σ depth·(x − px)·e^(−r²)；等值线是绕着坑拐弯的竖线。depth < 1 时 ∂h/∂x 处处为正，每条线都是一条从上到下的单值曲线，不打圈（原片 s/011–022）。 */
export function distortionField(pits: readonly Pit[]) {
  return (x: number, y: number) => {
    let h = x
    for (const p of pits) {
      const dx = x - p.x
      const dy = y - p.y
      h -= p.depth * dx * Math.exp(-((dx / p.sx) ** 2) - (dy / p.sy) ** 2)
    }
    return h
  }
}

/** 角上的八位计数：第 frame 帧的值（每帧乘 0.93–1.03 的随机数，跟原版画板一样走）。 */
export function counterAt(seed: number, index: number, frame: number): number {
  const rand = seeded(seed * 31 + index)
  let value = Math.floor(500_000 + rand() * 4_000_000)
  const steps = ((frame % 600) + 600) % 600
  for (let k = 0; k < steps; k += 1) value = Math.max(0, Math.round(value * (0.93 + rand() * 0.1)))
  return value % 100_000_000
}

export const eightDigits = (value: number) => String(Math.max(0, Math.floor(value)) % 100_000_000).padStart(8, '0')
