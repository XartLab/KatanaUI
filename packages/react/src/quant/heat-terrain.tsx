// SPDX-License-Identifier: MIT
/**
 * HeatTerrain: one rows-by-columns count matrix in two views that share a camera: a flat heatmap with the numbers in the cells, and a terrain of bars
 * you can orbit, zoom into and flatten again.
 * 热力地形（#554，用户 2026-12-24 定要 2D 与 2.5D）：行 × 列的一份计数，平面是写着数的热力图，立体是能转的柱子地形；两者一个镜头，切换时压平或立起来。
 * 交互看过 Arc 的 Activity terrain 页面（没取代码），画法是我们自己的（heat-terrain-model.ts）。
 * 拖动转视角；点一根柱子推近并选中，再点一次或 Esc 回来；悬停时同行同列留着、其余压暗。滚轮不拦，页面照常滚。
 * 键盘：方向键走格，Enter / 空格选中，Shift 加方向键转视角，+ / − 缩放，Esc 复位。只收非负的计数；空格和 0 是一块地砖。
 * 颜色取 --k-ht-color（默认 --series-1）。包里不带文字（labels 默认英文）、不带数据。
 */
import {
  useEffect,
  useId,
  useImperativeHandle,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
  type Ref,
} from 'react'
import { animate } from 'motion/react'
import { LcdTooltip } from '../lib/chart/chart-kit/lcd-tooltip.tsx'
import { cn } from '../lib/cn.ts'
import { hover as hoverMotion, settle } from '../lib/motion.ts'
import { useMotionReduced } from '../lib/motion-preference.tsx'
import { RESTYLE_ATTRIBUTES } from '../lib/theme-restyle.ts'
import { MAX_DPR, resolveCssColors, type Rgb } from '../lib/canvas-runtime.ts'
import {
  aimAt,
  cellAspect,
  cellCenter,
  FLY_ZOOM,
  hitBar,
  labelEdges,
  mixCamera,
  orbit,
  peakHeight,
  PLANE_CAMERA,
  readableOn,
  TERRAIN_CAMERA,
  terrainBars,
  terrainProjector,
  ZOOM_RANGE,
  type TerrainBar,
  type TerrainCamera,
  type TerrainGrid,
  type TerrainView,
} from './heat-terrain-model.ts'
import { cellValue, type MatrixHeatColumn, type MatrixHeatRow } from './matrix-heat-model.ts'

export type { TerrainView } from './heat-terrain-model.ts'

/** Texts of HeatTerrain (the package ships no text; the defaults are English). */
export type HeatTerrainLabels = {
  /** Accessible name of the chart. */
  chart: string
  /** How to operate it, read after the name. */
  hint: string
  /** Button that puts the camera back. */
  reset: string
  /** Name of the value in the hover window. */
  value: string
  /** Name of the reason in the hover window. */
  reason: string
  /** Text of an empty cell. */
  empty: string
  /** Ends of the legend. */
  legend: { low: string; high: string }
  /** Shown when there is no row or no column. */
  none: string
}

export const defaultTerrainLabels: HeatTerrainLabels = {
  chart: 'Heat terrain',
  hint: 'Arrow keys move between cells, Enter selects, Shift with arrow keys orbits, plus and minus zoom, Escape resets.',
  reset: 'Reset view',
  value: 'Value',
  reason: 'Reason',
  empty: '—',
  legend: { low: 'Low', high: 'High' },
  none: 'No data',
}

export type HeatTerrainSelection = { row: string; column: string }

export type HeatTerrainProps = {
  /** Column headers (e.g. trading days), in display order. */
  columns: readonly MatrixHeatColumn[]
  /** Rows (e.g. themes); each has one cell per column. Values are counts, zero or more. */
  rows: readonly MatrixHeatRow[]
  /** plane (default): the flat heatmap. terrain: the raised bars. */
  view?: TerrainView
  /** Selected cell (controlled); null for none. Leave it out to let the chart keep its own. */
  selected?: HeatTerrainSelection | null
  /** A cell was picked or let go (null) with a click, Enter or Escape. */
  onSelect?: (cell: HeatTerrainSelection | null) => void
  /** How a value is written (default String); cell.text wins. */
  formatValue?: (value: number) => string
  /** Texts; English defaults. */
  labels?: Partial<HeatTerrainLabels>
  /** Extra class name on the root; set the height here (default 320px). */
  className?: string
}

type Pos = { row: number; col: number }

const COLORS = [
  'var(--k-ht-color, var(--series-1))',
  '--k-surface-base-background',
  '--k-content-primary-foreground',
  '--k-content-secondary-foreground',
]
const FALLBACK: Rgb[] = [
  [232, 90, 18],
  [16, 16, 16],
  [240, 240, 240],
  [160, 160, 160],
]
/** 地砖：底色里掺一点前景，空格看得见又不抢。 */
const TILE = 0.08
/** 有数的格子最浅也有这么深，1 和 0 分得开。 */
const LOW = 0.26
/** 柱子两侧比顶面暗多少：同一盏灯从左上照下来。 */
const SHADE = { top: 1, u: 0.62, v: 0.8 } as const
/** 压暗到剩多少。 */
const DIMMED = 0.42
/** 走过这么多像素才算拖动，少于它是点。 */
const DRAG_PX = 4
const LABEL_GAP = 8

const blend = (a: Rgb, b: Rgb, t: number): Rgb => [0, 1, 2].map((i) => a[i]! + (b[i]! - a[i]!) * t) as Rgb
const css = (c: Rgb) => `#${c.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')}`
const BLACK: Rgb = [0, 0, 0]
const WHITE: Rgb = [255, 255, 255]
const same = (a: Pos | null, b: Pos | null) => a?.row === b?.row && a?.col === b?.col

type Paint = {
  grid: TerrainGrid
  rows: readonly MatrixHeatRow[]
  columns: readonly MatrixHeatColumn[]
  texts: readonly string[]
  camera: TerrainCamera
  heights: Float32Array
  hovered: Pos | null
  picked: Pos | null
  /** 0–1：压暗走到哪了。 */
  dim: number
}

/** 超宽的名字截到 room 以内，带省略号。 */
function clip(context: CanvasRenderingContext2D, label: string, room: number) {
  let text = label
  while (text.length > 2 && context.measureText(text).width > room + 1) text = `${text.replace(/…$/, '').slice(0, -1)}…`
  return text
}

/** 画一帧，返回画了的柱子（命中用）和投影。 */
function paint(
  context: CanvasRenderingContext2D,
  width: number,
  height: number,
  colors: Rgb[],
  font: string,
  scene: Paint,
) {
  const { grid, camera, heights, hovered, picked } = scene
  const [tone, base, ink, muted] = colors as [Rgb, Rgb, Rgb, Rgb]
  context.clearRect(0, 0, width, height)
  context.font = font
  const nameRoom = Math.min(width * 0.28, Math.max(...scene.rows.map((row) => context.measureText(row.label).width)))
  // 行名那一侧留出行名的宽，另一侧只留半个列名；转过正面时两侧平滑对调。
  const swap = Math.min(1, Math.max(0, Math.sin(camera.yaw) * 3))
  const wide = nameRoom + LABEL_GAP + 4
  const slim = 8 + 20 * camera.lift
  const pad = {
    left: wide + (slim - wide) * swap,
    right: slim + (wide - slim) * swap,
    top: 8,
    bottom: 22 + 8 * camera.lift,
  }
  const P = terrainProjector(grid, camera, width, height, pad)
  const bars = terrainBars(grid, P, heights)
  const tile = blend(base, ink, TILE)
  const lead = hovered ?? picked
  const colorOf = (row: number, col: number) => {
    const share = heights[row * grid.cols + col]!
    const color = share > 0 ? blend(tile, tone, LOW + (1 - LOW) * share) : tile
    const out = lead !== null && row !== lead.row && col !== lead.col
    return out ? blend(color, base, (1 - DIMMED) * scene.dim) : color
  }
  context.lineJoin = 'round'
  for (const bar of bars) {
    const color = colorOf(bar.row, bar.col)
    for (const face of bar.faces) {
      context.beginPath()
      face.points.forEach(([x, y], i) => (i ? context.lineTo(x, y) : context.moveTo(x, y)))
      context.closePath()
      context.fillStyle = css(blend([0, 0, 0], color, SHADE[face.kind]))
      context.fill()
    }
    const marked = same(bar, hovered) || same(bar, picked)
    if (marked) {
      const top = bar.faces.at(-1)!.points
      context.beginPath()
      top.forEach(([x, y], i) => (i ? context.lineTo(x, y) : context.moveTo(x, y)))
      context.closePath()
      context.strokeStyle = css(ink)
      context.lineWidth = 1.5
      context.stroke()
    }
  }
  // 平面写数，立起来的过程里淡掉。
  if (camera.lift < 1) {
    context.textAlign = 'center'
    context.textBaseline = 'middle'
    context.globalAlpha = (1 - camera.lift) ** 3
    const cellW = Math.abs(P.point(grid.aspect, 0, 0)[0] - P.point(0, 0, 0)[0])
    for (const { row, col } of bars) {
      const text = scene.texts[row * grid.cols + col]!
      if (context.measureText(text).width > cellW - 4) continue
      const color = colorOf(row, col)
      const [x, y] = P.point(...cellCenter(grid, row, col), 0)
      const empty = heights[row * grid.cols + col]! <= 0
      const face = readableOn(color, empty ? [muted, WHITE, BLACK] : [WHITE, BLACK])
      context.fillStyle = css(face)
      context.fillText(text, x, y)
    }
    context.globalAlpha = 1
  }
  // 行名、列名标在近的那条边外侧，跟着边的朝向靠左、靠右或居中；会叠的不写，指着的那一个总是写。
  const edge = labelEdges(camera)
  const halfU = (grid.cols * grid.aspect) / 2
  const halfV = grid.rows / 2
  const taken: [number, number, number, number][] = []
  const middle = P.point(0, 0, 0)
  const place = (names: readonly { label: string }[], lit: number | null, spot: (i: number) => [number, number]) => {
    const [first, last] = [spot(-0.5), spot(names.length - 0.5)]
    const along = Math.hypot(last[0] - first[0], last[1] - first[1]) || 1
    let [nx, ny] = [(last[1] - first[1]) / along, (first[0] - last[0]) / along]
    if (nx * (first[0] - middle[0]) + ny * (first[1] - middle[1]) < 0) [nx, ny] = [-nx, -ny]
    const align = Math.abs(nx) < 0.45 ? 'center' : nx < 0 ? 'right' : 'left'
    context.textAlign = align
    context.textBaseline = 'middle'
    const order = names.map((_, i) => i).sort((a, b) => Number(b === lit) - Number(a === lit))
    for (const i of order) {
      const text = clip(context, names[i]!.label, nameRoom)
      const w = context.measureText(text).width
      const at = spot(i)
      const x = at[0] + nx * LABEL_GAP
      const y = at[1] + ny * (LABEL_GAP + 5)
      const x0 = align === 'right' ? x - w : align === 'left' ? x : x - w / 2
      const box: [number, number, number, number] = [x0 - 3, y - 6, x0 + w + 3, y + 6]
      if (taken.some((b) => box[0] < b[2] && b[0] < box[2] && box[1] < b[3] && b[1] < box[3])) continue
      taken.push(box)
      context.fillStyle = css(i === lit ? ink : muted)
      context.fillText(text, x, y)
    }
  }
  place(scene.rows, lead?.row ?? null, (i) => P.point(edge.u * halfU, i + 0.5 - halfV, 0))
  place(scene.columns, lead?.col ?? null, (i) => P.point((i + 0.5) * grid.aspect - halfU, edge.v * halfV, 0))
  return { bars, P }
}

const turned = (camera: TerrainCamera, home: TerrainCamera) =>
  Math.abs(camera.yaw - home.yaw) > 0.01 || Math.abs(camera.tilt - home.tilt) > 0.01 || camera.zoom !== home.zoom

type Stage = {
  /** 键盘 / 复位按钮要的几个动作。 */
  home: () => void
  turn: (dx: number, dy: number) => void
  zoom: (factor: number) => void
}

export function HeatTerrain({
  columns,
  rows,
  view = 'plane',
  selected,
  onSelect,
  formatValue = String,
  labels: labelsProp,
  className,
}: HeatTerrainProps) {
  const labels = { ...defaultTerrainLabels, ...labelsProp }
  const hintId = useId()
  const stage = useRef<Stage>(null)
  const [own, setOwn] = useState<HeatTerrainSelection | null>(null)
  const [cursor, setCursor] = useState<Pos | null>(null)
  const [tip, setTip] = useState<{ x: number; y: number } | null>(null)
  const [moved, setMoved] = useState(false)
  const chosen = selected === undefined ? own : selected
  const find = (cell: HeatTerrainSelection | null): Pos | null => {
    if (!cell) return null
    const row = rows.findIndex((r) => r.id === cell.row)
    const col = columns.findIndex((c) => c.id === cell.column)
    return row < 0 || col < 0 ? null : { row, col }
  }
  const picked = find(chosen)
  const at = cursor && cursor.row < rows.length && cursor.col < columns.length ? cursor : null
  const pick = (pos: Pos | null) => {
    const next = pos && !same(pos, picked) ? { row: rows[pos.row]!.id, column: columns[pos.col]!.id } : null
    if (selected === undefined) setOwn(next)
    onSelect?.(next)
  }
  const textAt = (pos: Pos) => {
    const cell = rows[pos.row]!.cells[pos.col]
    const value = cellValue(cell)
    return value === null ? labels.empty : (cell?.text ?? formatValue(value))
  }

  if (rows.length === 0 || columns.length === 0)
    return (
      <div className={cn('k-ht', className)} data-slot="heat-terrain" data-empty="true">
        <p className="k-ht-none" role="status">
          {labels.none}
        </p>
      </div>
    )

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.target !== event.currentTarget) return
    const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[event.key]
    if (step && event.shiftKey) stage.current?.turn(step[0]! * 24, step[1]! * 16)
    else if (step) {
      const from = at ?? picked
      setCursor(
        from
          ? {
              row: Math.min(rows.length - 1, Math.max(0, from.row + step[1]!)),
              col: Math.min(columns.length - 1, Math.max(0, from.col + step[0]!)),
            }
          : { row: 0, col: columns.length - 1 },
      )
    } else if ((event.key === 'Enter' || event.key === ' ') && at) pick(at)
    else if (event.key === '+' || event.key === '=') stage.current?.zoom(1.25)
    else if (event.key === '-') stage.current?.zoom(0.8)
    else if (event.key === 'Escape' && (at || picked || moved)) {
      setCursor(null)
      if (picked) pick(null)
      stage.current?.home()
    } else return
    event.preventDefault()
  }

  const reason = at ? rows[at.row]!.cells[at.col]?.reason : undefined
  return (
    <div className={cn('k-ht', className)} data-slot="heat-terrain" data-view={view}>
      <div
        className="k-ht-stage"
        role="group"
        tabIndex={0}
        aria-label={labels.chart}
        aria-describedby={hintId}
        onKeyDown={onKeyDown}
        onBlur={() => setCursor(null)}
      >
        <TerrainCanvas
          ref={stage}
          rows={rows}
          columns={columns}
          texts={rows.flatMap((_, row) => columns.map((_c, col) => textAt({ row, col })))}
          view={view}
          hovered={at}
          picked={picked}
          onHover={setCursor}
          onPick={pick}
          onAnchor={(next) => setTip((prev) => (prev?.x === next?.x && prev?.y === next?.y ? prev : next))}
          onMoved={setMoved}
        />
        {at && tip && (
          <LcdTooltip
            className="k-ht-tip"
            style={{ left: tip.x, top: tip.y }}
            side="auto"
            title={`${rows[at.row]!.label} · ${columns[at.col]!.label}`}
            rows={[
              { key: 'value', label: labels.value, value: textAt(at) },
              ...(reason ? [{ key: 'reason', label: labels.reason, value: reason }] : []),
            ]}
          />
        )}
        {moved && (
          <button
            type="button"
            className="k-ht-reset k-press"
            data-slot="heat-terrain-reset"
            onClick={(event) => {
              // 按钮随后就没了，焦点还给图，键盘接着能用。
              event.currentTarget.parentElement!.focus({ preventScroll: true })
              if (picked) pick(null)
              stage.current?.home()
            }}
          >
            {labels.reset}
          </button>
        )}
      </div>
      <span id={hintId} className="sr-only">
        {labels.hint}
      </span>
      <span className="sr-only" aria-live="polite" data-slot="heat-terrain-readout">
        {at ? `${rows[at.row]!.label} ${columns[at.col]!.label} ${textAt(at)}${reason ? ` ${reason}` : ''}` : ''}
      </span>
      <div className="sr-only">
        <table>
          <caption>{labels.chart}</caption>
          <thead>
            <tr>
              <td />
              {columns.map((column) => (
                <th key={column.id} scope="col">
                  {column.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, r) => (
              <tr key={row.id}>
                <th scope="row">{row.label}</th>
                {columns.map((column, c) => (
                  <td key={column.id}>{textAt({ row: r, col: c })}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="k-ht-legend" aria-hidden="true">
        <span>{labels.legend.low}</span>
        <i />
        <span>{labels.legend.high}</span>
      </div>
    </div>
  )
}

type CanvasProps = {
  ref: Ref<Stage>
  rows: readonly MatrixHeatRow[]
  columns: readonly MatrixHeatColumn[]
  texts: readonly string[]
  view: TerrainView
  hovered: Pos | null
  picked: Pos | null
  onHover: (pos: Pos | null) => void
  /** 点到柱子外面给 null（放开选中）。 */
  onPick: (pos: Pos | null) => void
  /** 浮窗的锚点（px）；没有指着的格子是 null。 */
  onAnchor: (point: { x: number; y: number } | null) => void
  onMoved: (moved: boolean) => void
}

/** 画布和镜头：高频的东西（镜头、柱高、压暗）都在 ref 里，不进 React 状态。 */
function TerrainCanvas({
  ref,
  rows,
  columns,
  texts,
  view,
  hovered,
  picked,
  onHover,
  onPick,
  onAnchor,
  onMoved,
}: CanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const reduced = useMotionReduced()
  const home = view === 'plane' ? PLANE_CAMERA : TERRAIN_CAMERA
  const camera = useRef(home)
  const heights = useRef(new Map<string, number>())
  const dim = useRef(0)
  const size = useRef({ width: 0, height: 0 })
  const colors = useRef<Rgb[]>(FALLBACK)
  const bars = useRef<TerrainBar[]>([])
  const flight = useRef<{ stop: () => void } | null>(null)
  const drag = useRef<{ x: number; y: number; from: TerrainCamera; live: boolean } | null>(null)
  const key = (row: number, col: number) => `${rows[row]!.id}\n${columns[col]!.id}`

  const draw = () => {
    const canvas = canvasRef.current
    const context = canvas?.getContext('2d')
    const { width, height } = size.current
    if (!canvas || !context || !width || !height) return
    const dpr = Math.min(MAX_DPR, window.devicePixelRatio || 1)
    const [w, h] = [Math.round(width * dpr), Math.round(height * dpr)]
    if (canvas.width !== w || canvas.height !== h) Object.assign(canvas, { width: w, height: h })
    context.setTransform(dpr, 0, 0, dpr, 0, 0)
    const grid = {
      rows: rows.length,
      cols: columns.length,
      aspect: cellAspect(rows.length, columns.length, width, height),
    }
    const now = new Float32Array(grid.rows * grid.cols)
    for (let r = 0; r < grid.rows; r += 1)
      for (let c = 0; c < grid.cols; c += 1) now[r * grid.cols + c] = heights.current.get(key(r, c)) ?? 0
    const style = getComputedStyle(canvas)
    const painted = paint(
      context,
      width,
      height,
      colors.current,
      `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`,
      {
        grid,
        rows,
        columns,
        texts,
        camera: camera.current,
        heights: now,
        hovered,
        picked,
        dim: dim.current,
      },
    )
    bars.current = painted.bars
    if (!hovered) return onAnchor(null)
    const [u, v] = cellCenter(grid, hovered.row, hovered.col)
    const z = now[hovered.row * grid.cols + hovered.col]! * peakHeight(grid)
    const [x, y] = painted.P.point(u, v, z)
    onAnchor({ x: Math.round(x), y: Math.round(y) })
  }
  const latest = useRef(draw)
  useEffect(() => {
    latest.current = draw
    draw()
  })

  /** 0 → 1 走一段；减少动态效果时直接到位。 */
  const run = (step: (t: number) => void, transition: typeof settle | typeof hoverMotion = settle) => {
    if (reduced) {
      step(1)
      latest.current()
      return { stop: () => {} }
    }
    return animate(0, 1, {
      ...transition,
      onUpdate: (t) => {
        step(t)
        latest.current()
      },
    })
  }
  const fly = (to: TerrainCamera, resting: TerrainCamera = home) => {
    flight.current?.stop()
    const from = camera.current
    onMoved(turned(to, resting))
    flight.current = run((t) => {
      camera.current = t >= 1 ? to : mixCamera(from, to, t)
    })
  }

  // 尺寸、主题。
  useEffect(() => {
    const canvas = canvasRef.current!
    const recolor = () => {
      colors.current = resolveCssColors(COLORS, canvas.parentElement!, FALLBACK)
      latest.current()
    }
    const resize = new ResizeObserver(([entry]) => {
      size.current = { width: entry!.contentRect.width, height: entry!.contentRect.height }
      latest.current()
    })
    resize.observe(canvas)
    const theme = new MutationObserver(recolor)
    theme.observe(document.documentElement, {
      attributes: true,
      subtree: true,
      attributeFilter: [...RESTYLE_ATTRIBUTES],
    })
    recolor()
    void document.fonts?.ready.then(() => latest.current())
    return () => {
      resize.disconnect()
      theme.disconnect()
      flight.current?.stop()
    }
  }, [])

  // 数变了：每格从看到的高度走到新高度；第一次直接是新高度。
  const signature = rows
    .map((row) => `${row.id}:${columns.map((column, c) => `${column.id}=${cellValue(row.cells[c])}`).join(',')}`)
    .join(';')
  useEffect(() => {
    const peak = Math.max(1e-9, ...rows.flatMap((row) => row.cells.map((cell) => cellValue(cell) ?? 0)))
    const from = heights.current
    const to = new Map<string, number>()
    rows.forEach((row, r) =>
      columns.forEach((_, c) => to.set(key(r, c), Math.max(0, cellValue(row.cells[c]) ?? 0) / peak)),
    )
    if (from.size === 0) {
      heights.current = to
      latest.current()
      return
    }
    const playing = run((t) => {
      heights.current = new Map([...to].map(([id, h]) => [id, (from.get(id) ?? 0) + (h - (from.get(id) ?? 0)) * t]))
    })
    return () => playing.stop()
    // oxlint-disable-next-line react-hooks/exhaustive-deps -- 只认内容变了没有，rows / columns 每次渲染可能是新数组
  }, [signature])

  // 换视图、换选中：镜头飞过去。立体里选中就推近，平面里只描边。
  const mounted = useRef(false)
  const target = picked && view === 'terrain' ? `${picked.row},${picked.col}` : ''
  useEffect(() => {
    if (!mounted.current && !target) {
      mounted.current = true
      return
    }
    mounted.current = true
    if (!picked || view === 'plane') return fly(home)
    const now = camera.current.lift > 0 ? camera.current : home
    const share = heights.current.get(key(picked.row, picked.col)) ?? 0
    const at = aimAt({ rows: rows.length, cols: columns.length }, picked.row, picked.col, share)
    fly({ ...now, lift: 1, zoom: FLY_ZOOM, focus: 1, at })
    // oxlint-disable-next-line react-hooks/exhaustive-deps -- 只在视图或选中的格变了时飞
  }, [view, target])

  const lit = hovered !== null || picked !== null
  useEffect(() => {
    const from = dim.current
    const playing = run((t) => {
      dim.current = from + (Number(lit) - from) * t
    }, hoverMotion)
    return () => playing.stop()
    // oxlint-disable-next-line react-hooks/exhaustive-deps -- 只在亮灭变了时走一次
  }, [lit])

  useImperativeHandle(ref, () => ({
    home: () => fly(home),
    turn: (dx, dy) => {
      if (view === 'terrain') fly(orbit(camera.current, dx, dy))
    },
    zoom: (factor) => {
      const zoom = Math.min(ZOOM_RANGE[1], Math.max(ZOOM_RANGE[0], camera.current.zoom * factor))
      fly({ ...camera.current, zoom, focus: zoom === 1 ? 0 : camera.current.focus })
    },
  }))

  const under = (event: PointerEvent<HTMLCanvasElement>) => {
    const box = event.currentTarget.getBoundingClientRect()
    return hitBar(bars.current, event.clientX - box.left, event.clientY - box.top)
  }
  return (
    <canvas
      ref={canvasRef}
      className="k-ht-canvas"
      data-slot="heat-terrain-canvas"
      aria-hidden="true"
      onPointerDown={(event) => {
        if (event.button !== 0) return
        drag.current = { x: event.clientX, y: event.clientY, from: camera.current, live: false }
      }}
      onPointerMove={(event) => {
        // 按下后没拖够就移出去、在外面松开：这里收不到松开，回来时键已经不按着了，那次不算。
        if (!(event.buttons & 1)) drag.current = null
        const start = drag.current
        if (start && view === 'terrain') {
          const [dx, dy] = [event.clientX - start.x, event.clientY - start.y]
          if (!start.live && Math.hypot(dx, dy) < DRAG_PX) return
          if (!start.live) {
            start.live = true
            flight.current?.stop()
            start.from = camera.current
            event.currentTarget.setPointerCapture(event.pointerId)
            event.currentTarget.dataset.dragging = ''
            onHover(null)
          }
          camera.current = orbit(start.from, dx, dy)
          onMoved(turned(camera.current, home))
          latest.current()
          return
        }
        const bar = under(event)
        if (!same(bar, hovered)) onHover(bar && { row: bar.row, col: bar.col })
      }}
      onPointerUp={(event) => {
        const start = drag.current
        drag.current = null
        delete event.currentTarget.dataset.dragging
        if (!start || start.live) return
        const bar = under(event)
        if (bar) onPick({ row: bar.row, col: bar.col })
        else if (picked) onPick(null)
      }}
      onPointerCancel={(event) => {
        drag.current = null
        delete event.currentTarget.dataset.dragging
      }}
      onPointerLeave={() => {
        if (!drag.current?.live) onHover(null)
      }}
    />
  )
}
