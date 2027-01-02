// SPDX-License-Identifier: MIT
// 改自 SmoothUI exposure-slider（https://github.com/educlopez/smoothui ，MIT，© 2024 Eduardo Calvo）
// 刻度尺式的双向调节：中间一根定位线，左右拖动刻度尺，对准的刻度亮起，上方环形读数左右半圆分别表示正负。
// 拿来调「净敞口、仓位偏移、杠杆」这类有正有负、中点是 0 的量；松手吸附到刻度；键盘 ← → 走一格、PageUp / PageDown 走十格、Home / End 到两端。
// 与 Slider 的分工：Slider 是 0 到 N 的单向值与区间，ExposureSlider 是以中点为基准的双向偏移，手感是拨盘。
// 与原件的差别：重写了取值与拖动（原件靠偏移量反推值，步长不为 1 时会错位），改成「当前格序号」为唯一状态，受控 / 非受控都支持；
// 加了 role=slider 与键盘；正负可按涨跌色着色（tone="pnl"）；读数格式由调用方给。
import { DialRuler } from './dial-ruler.tsx'

const PAGE_NOTCHES = 10

export type ExposureSliderProps = {
  /** Accessible name of the dial, for example "Net exposure". */
  label: string
  /** Lowest value, at the left end of the ruler. */
  min?: number
  /** Highest value, at the right end of the ruler. */
  max?: number
  /** Distance between two notches. */
  step?: number
  /** Value (controlled). */
  value?: number
  /** Value at first render when uncontrolled. */
  defaultValue?: number
  /** Called with the new value whenever the notch under the line changes. */
  onValueChange?: (value: number) => void
  /** Turn the number into text; the default prints it with a sign. */
  format?: (value: number) => string
  /** pnl paints positive values with the gain colour and negative ones with the loss colour; accent paints both with the accent. */
  tone?: 'accent' | 'pnl'
  /** Draw the ring and the number above the ruler. */
  showIndicator?: boolean
  /** Extra class name on the root. */
  className?: string
}

const defaultFormat = (value: number) => (value > 0 ? `+${value}` : String(value))

const exposureKeyIndex = (key: string, _shift: boolean, index: number, count: number): number | null => {
  const moves: Record<string, number> = {
    ArrowRight: index + 1,
    ArrowUp: index + 1,
    ArrowLeft: index - 1,
    ArrowDown: index - 1,
    PageUp: index + PAGE_NOTCHES,
    PageDown: index - PAGE_NOTCHES,
    Home: 0,
    End: count - 1,
  }
  return moves[key] ?? null
}

export function ExposureSlider({
  label,
  min = -20,
  max = 20,
  step = 1,
  value,
  defaultValue = 0,
  onValueChange,
  format = defaultFormat,
  tone = 'accent',
  showIndicator = true,
  className,
}: ExposureSliderProps) {
  return (
    <DialRuler
      label={label}
      min={min}
      max={max}
      step={step}
      value={value}
      defaultValue={defaultValue}
      onValueChange={onValueChange}
      format={format}
      showIndicator={showIndicator}
      className={className}
      slots={{ root: 'exposure-slider', value: 'exposure-slider-value', ruler: 'exposure-slider-ruler' }}
      rulerHeightClass="h-10"
      ulHeightClass="h-full"
      litMode="active"
      keyIndex={exposureKeyIndex}
      inactiveColor="var(--ink-300)"
      activeColor={(v) =>
        tone === 'pnl' ? (v > 0 ? 'var(--pnl-up)' : v < 0 ? 'var(--pnl-down)' : 'var(--ink-100)') : 'var(--accent)'
      }
      arcRatio={(v) => (v >= 0 ? (max > 0 ? v / max : 0) : min < 0 ? -v / -min : 0)}
      flipNegativeArc
    />
  )
}
