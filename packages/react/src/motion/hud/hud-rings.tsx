// SPDX-License-Identifier: MIT
// HudRings（#373）：底座同心环加刻度，外圈一道虚线环在转。从 HoloDepth（#371）的投影台底座抽出来，几何在 hud-model.ts 的 ringsGeometry。
// HudRings 是平面的（圆压成椭圆，tilt 控制压扁多少），自带 svg、宽度跟随容器；HudRingsMark 是 svg 片段，接受算好的几何（HoloDepth 传相机投影后的那份）。
// 纯装饰：整张 svg aria-hidden。转圈的周期是 8 × --dur-spin，减少动态效果时停下。
import { cn } from '../../lib/cn.ts'
import { useMemo, type ComponentPropsWithoutRef } from 'react'
import { flatProjection, HUD_RINGS, ringsGeometry, type HudRingsGeometry } from './hud-model.ts'
import { useHudTone, type HudTone } from './hud-stage.tsx'

export type HudRingsMarkProps = {
  /** Paths from `ringsGeometry`. 算好的几何（ringsGeometry 的结果）。 */
  geometry: HudRingsGeometry
  /** `all` (default); `static` leaves out the spinning ring, `spin` draws only it (own svg layer). 画哪部分。 */
  part?: 'all' | 'static' | 'spin'
}

/** The base rings as an svg fragment. 底座环的 svg 片段。 */
export function HudRingsMark({ geometry, part = 'all' }: HudRingsMarkProps) {
  const spin =
    part === 'static' ? null : (
      <path className="k-hud-ring k-hud-ring-spin" d={geometry.spin} strokeOpacity={0.45} strokeWidth={1.2} />
    )
  if (part === 'spin') return spin
  return (
    <>
      {geometry.rings.map((ring, i) => (
        <path key={i} className="k-hud-ring" d={ring.d} strokeOpacity={ring.opacity} strokeWidth={1.2} />
      ))}
      <path className="k-hud-ring" d={geometry.ticks} strokeOpacity={0.5} />
      {spin}
    </>
  )
}

export type HudRingsProps = Omit<ComponentPropsWithoutRef<'svg'>, 'children'> & {
  /** Vertical squash: 1 is a circle seen from above, 0.35 (default) a base seen at an angle. 纵向压扁：1 是正圆，默认 0.35。 */
  tilt?: number
  /** Spin the outer dashed ring. 外圈虚线环转不转（默认转）。 */
  spin?: boolean
  /** Colour scheme; defaults to the enclosing HudStage, else cyan. 色调，默认跟 HudStage，都没有是青。 */
  tone?: HudTone
}

/** 视口：外圈刻度到 17.2、最外一道环 18；留 1 个单位的边，线宽不被裁。 */
const EXTENT = HUD_RINGS.rings.at(-1)!.radius + 1
const UNIT = 10

/** Flat base rings with ticks; scales to the container width. 平面底座环与刻度，宽度跟随容器。 */
export function HudRings({ tilt = 0.35, spin = true, tone, className, ...rest }: HudRingsProps) {
  const t = useHudTone(tone)
  const squash = Number.isFinite(tilt) ? Math.min(1, Math.max(0.05, tilt)) : 0.35
  const w = EXTENT * 2 * UNIT
  const h = EXTENT * 2 * UNIT * squash
  const geometry = useMemo(
    () => ringsGeometry(flatProjection(w / 2, h / 2, UNIT, squash), { ...HUD_RINGS, stretch: 1 }),
    [w, h, squash],
  )
  return (
    <svg
      aria-hidden="true"
      className={cn('k-hud k-hud-rings', className)}
      data-slot="hud-rings"
      data-tone={t}
      viewBox={`0 0 ${w} ${h}`}
      {...rest}
    >
      <HudRingsMark geometry={geometry} part={spin ? 'all' : 'static'} />
    </svg>
  )
}
