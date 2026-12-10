// SPDX-License-Identifier: MIT
// HUD 套件（#373）的纯函数模型：2.5D 视差（指针 → 每层的反向平移）、引线（锚点 → 斜线 → 横线 → 字，放不下往左翻）、底座环（同心环、刻度、转圈的虚线环）。
// 从 HoloDepth（#371，holo-depth-model.ts）里抽出来：数值与算式照旧，HoloDepth 现在调这里，外观不变。组件只负责画，性质测试直接跑这些函数。

/** 指针在舞台上的位置，归一化到 [-0.5, 0.5]（正中是 0）。 */
export type HudPointer = { x: number; y: number }
export type HudPoint = { x: number; y: number }
export type HudRect = { left: number; top: number; width: number; height: number }

/** 最近一层（depth = 1）在指针到边时最多平移多少像素。 */
export const HUD_SHIFT_PX = 18

const finite = (value: number) => Number.isFinite(value)
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))
/** 非有限数当 0，再夹进 [-1, 1]。 */
export const unitAxis = (value: number) => (finite(value) ? clamp(value, -1, 1) : 0)
/** 深度的清洗：非有限数当 0，夹进 [0, 1]。 */
export const hudDepth = (depth: number) => (finite(depth) ? clamp(depth, 0, 1) : 0)

/**
 * 某一层的平移（像素）：深度 × 指针偏移（到边是 ±1）× shift，方向与指针相反。
 * 不变量：|位移| ≤ 深度 × shift；同一指针下位移与深度成正比；指针 null（离开）时是 0。
 */
export function hudOffset(depth: number, pointer: HudPointer | null, shift: number = HUD_SHIFT_PX): HudPoint {
  if (!pointer) return { x: 0, y: 0 }
  const d = hudDepth(depth)
  const s = finite(shift) ? Math.max(0, shift) : 0
  // + 0 把 -0 归成 0：指针在正中时位移就是 0。
  return { x: -d * unitAxis(pointer.x * 2) * s + 0, y: -d * unitAxis(pointer.y * 2) * s + 0 }
}

/** 指针事件 → 归一化指针（夹进 [-0.5, 0.5]）。矩形没有面积时是正中。 */
export function pointerIn(clientX: number, clientY: number, rect: DOMRectReadOnly | HudRect): HudPointer {
  if (!(rect.width > 0 && rect.height > 0)) return { x: 0, y: 0 }
  return {
    x: clamp((clientX - rect.left) / rect.width - 0.5, -0.5, 0.5),
    y: clamp((clientY - rect.top) / rect.height - 0.5, -0.5, 0.5),
  }
}

// ---- 引线 ----

/**
 * 引线的尺寸（像素）：从锚点斜上 rise、再横拉 run，字离锚点 gap。
 * 字宽：12px 等宽字 0.6em 加 0.1em 字距，半角 latinPx = 8.4、全角 widePx = 12 + 1.2 = 13.2；charPx = 8 是 HoloDepth（#371）原来一律用的估值（legacy）。
 */
export const HUD_CALLOUT = { rise: 40, run: 150, gap: 46, charPx: 8, latinPx: 8.4, widePx: 13.2 } as const

export type HudCalloutGeometry = {
  /** 引线路径（锚点 → 斜线 → 横线）。 */
  d: string
  /** 字的落点与对齐：往左翻时右对齐。 */
  text: HudPoint & { anchor: 'start' | 'end' }
  /** 往右（1）还是往左（-1）。 */
  dir: 1 | -1
}

/** 全角字（中日韩、全角标点、韩文）。 */
const WIDE = /[\u1100-\u115f\u2e80-\ua4cf\uac00-\ud7a3\uf900-\ufaff\ufe30-\ufe4f\uff00-\uff60\uffe0-\uffe6]/u

/** 字的估宽（像素）：半角每字 latinPx，全角每字 widePx。 */
export function calloutTextWidth(text: string): number {
  let w = 0
  for (const ch of text) w += WIDE.test(ch) ? HUD_CALLOUT.widePx : HUD_CALLOUT.latinPx
  return w
}

/**
 * 从 from 拉一条引线到字；字会伸出 width 右边就整条往左翻（字右对齐）。
 * legacy 为 true 时照 HoloDepth（#371）原来的算法：每字一律按 charPx 估宽、往左翻后不管左边出不出界（HoloDepth 要外观不变才传）。
 * 否则：按 calloutTextWidth 估宽（半角 8.4、全角 13.2），往左翻后字的左端夹在 0 以内（字比两边都长时贴左边放，右端可能盖住引线的横线）。
 */
export function calloutGeometry(from: HudPoint, text: string, width: number, legacy = false): HudCalloutGeometry {
  const { rise, run, gap, charPx } = HUD_CALLOUT
  const tw = legacy ? text.length * charPx : calloutTextWidth(text)
  const left = from.x + gap + tw > width
  const dir = left ? -1 : 1
  const tx = from.x + dir * gap
  return {
    d: `M${from.x},${from.y} l${dir * rise},-${rise} h${dir * run}`,
    text: { x: left && !legacy ? Math.max(tx, tw) : tx, y: from.y - gap, anchor: left ? 'end' : 'start' },
    dir,
  }
}

// ---- 底座环 ----

/** 底座的规格（世界单位）：三道同心环（不透明度递减）、刻度（每 6°，每 30° 长一格）、一道会转的虚线环；时间方向拉长 stretch 倍。 */
export const HUD_RINGS = {
  rings: [
    { radius: 13, opacity: 0.55 },
    { radius: 15.5, opacity: 0.3 },
    { radius: 18, opacity: 0.18 },
  ],
  tickInner: 15.5,
  tickOuter: 16.2,
  tickMajor: 17.2,
  tickStep: 6,
  majorEvery: 30,
  spin: 16.8,
  stretch: 1.4,
} as const

export type HudRingsSpec = {
  rings: readonly { radius: number; opacity: number }[]
  tickInner: number
  tickOuter: number
  tickMajor: number
  tickStep: number
  majorEvery: number
  spin: number
  stretch: number
}

export type HudRingsGeometry = {
  rings: readonly { d: string; opacity: number }[]
  ticks: string
  spin: string
}

const r1 = (v: number) => Math.round(v * 10) / 10
const pt = (p: HudPoint) => `${r1(p.x)},${r1(p.y)}`
/** 折线路径（坐标保留一位小数）。 */
export const polyline = (points: readonly HudPoint[]) => (points.length ? `M${points.map(pt).join('L')}` : '')
const deg = (a: number) => (a * Math.PI) / 180

/**
 * 底座环的几何：在地面（x, z）上画圆，交给 project 投到屏幕。HoloDepth 传相机投影；HudRings 传平面椭圆。
 * 每道环 91 个点（每 4°）；刻度每 tickStep 度一根，majorEvery 的倍数长到 tickMajor。
 */
export function ringsGeometry(
  project: (x: number, z: number) => HudPoint,
  spec: HudRingsSpec = HUD_RINGS,
): HudRingsGeometry {
  const ring = (radius: number) =>
    polyline(
      Array.from({ length: 91 }, (_, j) =>
        project(Math.cos(deg(j * 4)) * radius, Math.sin(deg(j * 4)) * radius * spec.stretch),
      ),
    )
  const innerZ = spec.tickInner * spec.stretch
  const step = spec.tickStep > 0 ? spec.tickStep : 6
  let ticks = ''
  for (let a = 0; a < 360; a += step) {
    const c = Math.cos(deg(a))
    const s = Math.sin(deg(a))
    const outer = a % spec.majorEvery ? spec.tickOuter : spec.tickMajor
    ticks += polyline([project(c * spec.tickInner, s * innerZ), project(c * outer, s * outer * spec.stretch)])
  }
  return {
    rings: spec.rings.map((r) => ({ d: ring(r.radius), opacity: r.opacity })),
    ticks,
    spin: ring(spec.spin),
  }
}

/** 平面底座的投影：圆心在 (cx, cy)，k 像素一个世界单位，纵向压成 tilt 倍（0 是一条线，1 是正圆）。 */
export const flatProjection =
  (cx: number, cy: number, k: number, tilt: number) =>
  (x: number, z: number): HudPoint => ({ x: cx + x * k, y: cy + z * k * clamp(finite(tilt) ? tilt : 0, 0, 1) })
