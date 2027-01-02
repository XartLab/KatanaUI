// SPDX-License-Identifier: MIT
// 单向刻度尺：中间一根定位线，左右拖动刻度尺，从 min 到当前值的刻度都亮，上方的环从 12 点顺时针画到当前值占全程的比例。
// 拿来调「仓位比例、杠杆、数量占可用的百分比」这类只有一侧的量；有正有负、中点是 0 的量用 ExposureSlider。
// 手感（一格的宽、弹簧、刻度按离定位线的距离变淡变矮、拖动跟手、松手吸附、← → 一格、Home / End 到两端）照本包的 ExposureSlider，
// 它改自 SmoothUI exposure-slider（https://github.com/educlopez/smoothui ，MIT，© 2024 Eduardo Calvo）。
// 带数字的大刻度、点一下刻度尺滑到点的那一格、Shift + 方向键与 PageUp / PageDown 走一大格、点按与拖动的分界 4px，
// 改自 Arc ruler-slider（https://github.com/kuratlielia/arc-library ，免费部分 MIT，© 2026 Elia Kuratli；2026-11-23 读，提交 8302b52）；
// 它的甩动惯性、拉过头回弹、触控板横滑、滚动数字读数没有取，手感跟 ExposureSlider 一致。
// 交互照 TradingView 下单面板的数量滑块：刻度从左端亮到当前值、点带数字的档位就到那一档（只取功能，没读到它的帮助页，待核对）。
// 与 ExposureSlider 的差别：大刻度只标「大刻度步长的整数倍」（1× 起的杠杆读 5×、10×…，不读 1×、6×…）；值在 min 时数字用中性色、环不画弧。
import { DialRuler, NOTCH_WIDTH, roundDial } from './dial-ruler.tsx'

// 按下后挪不到 4px 算点按：来自 Arc ruler-slider 的 TAP_SLOP。
const TAP_SLOP = 4

export type RulerSliderProps = {
  /** Accessible name of the ruler, for example "Position size". */
  label: string
  /** Lowest value, at the left end of the ruler; the lit notches start here. */
  min?: number
  /** Highest value, at the right end of the ruler. */
  max?: number
  /** Distance between two notches. */
  step?: number
  /** Notches in one large step: values on a multiple of it get a number, and PageUp / PageDown or Shift with an arrow move this far. */
  majorEvery?: number
  /** Value (controlled). */
  value?: number
  /** Value at first render when uncontrolled; defaults to min. */
  defaultValue?: number
  /** Called with the new value whenever the notch under the line changes. */
  onValueChange?: (value: number) => void
  /** Turn the number into text for the readout, the numbered notches and the spoken value. */
  format?: (value: number) => string
  /** Draw the ring and the number above the ruler. */
  showIndicator?: boolean
  /** Extra class name on the root. */
  className?: string
}

/** 按键要走到的格序号；不认的键返回 null。Shift + 方向键与 PageUp / PageDown 走一大格（majorEvery 格）。 */
export function rulerKeyIndex(
  key: string,
  shiftKey: boolean,
  index: number,
  count: number,
  majorEvery: number,
): number | null {
  const one = shiftKey ? majorEvery : 1
  const moves: Record<string, number> = {
    ArrowRight: index + one,
    ArrowUp: index + one,
    ArrowLeft: index - one,
    ArrowDown: index - one,
    PageUp: index + majorEvery,
    PageDown: index - majorEvery,
    Home: 0,
    End: count - 1,
  }
  return moves[key] ?? null
}

/** 点按处离定位线 offset 像素，刻度尺要滑到的格序号（不夹范围，交给 commit）。 */
export const rulerTapIndex = (index: number, offset: number) => index + Math.round(offset / NOTCH_WIDTH)

/** 环画多少：从 min 起到当前值占全程的比例，夹在 0 到 1。 */
export const rulerRatio = (value: number, min: number, max: number) =>
  max > min ? Math.min(1, Math.max(0, (value - min) / (max - min))) : 0

export function RulerSlider({
  label,
  min = 0,
  max = 100,
  step = 1,
  majorEvery = 10,
  value,
  defaultValue,
  onValueChange,
  format = String,
  showIndicator = true,
  className,
}: RulerSliderProps) {
  const major = Math.max(1, Math.round(majorEvery))
  const majorStep = step * major
  const markOf = (i: number) => {
    const v = roundDial(min + i * step)
    const k = v / majorStep
    return Math.abs(k - Math.round(k)) < 1e-6 ? format(v) : undefined
  }
  return (
    <DialRuler
      label={label}
      min={min}
      max={max}
      step={step}
      value={value}
      defaultValue={defaultValue ?? min}
      onValueChange={onValueChange}
      format={format}
      showIndicator={showIndicator}
      className={className}
      slots={{
        root: 'ruler-slider',
        value: 'ruler-slider-value',
        ruler: 'ruler-slider-ruler',
        arc: 'ruler-slider-arc',
      }}
      rulerHeightClass="h-14"
      ulHeightClass="h-10"
      ariaOrientation="horizontal"
      litMode="upto"
      notchDataAttr
      tapSlop={TAP_SLOP}
      onTapIndex={rulerTapIndex}
      keyIndex={(key, shift, index, count) => rulerKeyIndex(key, shift, index, count, major)}
      inactiveColor="var(--ink-300)"
      activeColor={(v) => (v <= min ? 'var(--ink-100)' : 'var(--accent)')}
      arcRatio={(v) => rulerRatio(v, min, max)}
      markOf={markOf}
    />
  )
}
