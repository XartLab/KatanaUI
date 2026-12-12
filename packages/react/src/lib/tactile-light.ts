// SPDX-License-Identifier: MIT
// TactilePress 的光照：光从固定方向来，影子朝反方向投，偏移 = 高度 × 影子方向。
// 按下时高度从 rest 降到 pressed，壳子朝影子方向挪 (rest − pressed) × 方向：影子落在桌面上的位置不变，像真的被按下去。

export type TactileVariant = 'raised' | 'keycap' | 'soft'
export type Vec = { x: number; y: number }
export type ShadowLayer = Vec & { blur: number; inset: boolean; color: 'shade' | 'side' | 'light' }

/** 三种外壳的高度（px）：静止与按下；blur 是软影的模糊 / 高度比。 */
export const TACTILE_PRESETS: Readonly<Record<TactileVariant, { rest: number; pressed: number; blur: number }>> = {
  raised: { rest: 5, pressed: 1, blur: 2 },
  keycap: { rest: 5, pressed: 1, blur: 1.2 },
  soft: { rest: 4, pressed: 0, blur: 2.5 },
}
/** 默认光从左上方来（顺时针从正上方量的角度）。 */
export const DEFAULT_LIGHT_DEG = 330
/** soft 按下后的内凹深度（px）。 */
export const SOFT_INSET = 2

const r4 = (n: number) => Math.round(n * 1e4) / 1e4 + 0

/** 影子方向（单位向量，屏幕坐标 y 向下）：从光源指向外。light 是光源方位，0 正上、90 正右。 */
export function shadowDirection(lightDeg: number): Vec {
  const a = (lightDeg * Math.PI) / 180
  return { x: r4(-Math.sin(a)), y: r4(Math.cos(a)) }
}

export type TactileFrame = {
  /** 静止与按下时影子的偏移（px）。 */
  rest: Vec
  pressed: Vec
  /** 按下时壳子的位移（px）。 */
  press: Vec
  restLayers: ShadowLayer[]
  pressedLayers: ShadowLayer[]
}

function layers(variant: TactileVariant, d: Vec, elevation: number, blurRatio: number): ShadowLayer[] {
  const off = { x: r4(d.x * elevation), y: r4(d.y * elevation) }
  const blur = r4(elevation * blurRatio)
  if (variant === 'keycap')
    return [
      { ...off, blur: 0, inset: false, color: 'side' },
      { ...off, blur: r4(blur + elevation), inset: false, color: 'shade' },
    ]
  if (variant === 'soft') {
    if (elevation === 0)
      return [
        { x: r4(d.x * SOFT_INSET), y: r4(d.y * SOFT_INSET), blur: SOFT_INSET * 2, inset: true, color: 'shade' },
        { x: r4(-d.x * SOFT_INSET), y: r4(-d.y * SOFT_INSET), blur: SOFT_INSET * 2, inset: true, color: 'light' },
      ]
    return [
      { ...off, blur, inset: false, color: 'shade' },
      { x: r4(-off.x), y: r4(-off.y), blur, inset: false, color: 'light' },
    ]
  }
  return [
    { ...off, blur, inset: false, color: 'shade' },
    // 迎光那条边的 1px 高光：内阴影朝 +d 偏，画在靠光源的边上。
    { x: d.x, y: d.y, blur: 0, inset: true, color: 'light' },
  ]
}

export function tactileFrame(variant: TactileVariant, lightDeg = DEFAULT_LIGHT_DEG): TactileFrame {
  const { rest, pressed, blur } = TACTILE_PRESETS[variant]
  const d = shadowDirection(lightDeg)
  const restOff = { x: r4(d.x * rest), y: r4(d.y * rest) }
  const pressedOff = { x: r4(d.x * pressed), y: r4(d.y * pressed) }
  return {
    rest: restOff,
    pressed: pressedOff,
    press: { x: r4(restOff.x - pressedOff.x), y: r4(restOff.y - pressedOff.y) },
    restLayers: layers(variant, d, rest, blur),
    pressedLayers: layers(variant, d, pressed, blur),
  }
}

const COLOR = {
  shade: 'var(--k-in-tactile-shade)',
  side: 'var(--k-in-tactile-side)',
  light: 'var(--k-in-tactile-light)',
}

/** box-shadow 的值；颜色只引用件自己的三个变量（fx2b.css 里由语义 token 调出）。 */
export const shadowCss = (list: readonly ShadowLayer[]) =>
  list.map((l) => `${l.inset ? 'inset ' : ''}${l.x}px ${l.y}px ${l.blur}px ${COLOR[l.color]}`).join(', ')
