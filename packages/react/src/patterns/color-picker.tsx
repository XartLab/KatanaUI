// SPDX-License-Identifier: MIT
// 改自 Arc color-picker（https://github.com/kuratlielia/uiarc ，registry/components/color-picker，MIT，Copyright (c) 2026 Elia Kuratli；v2 提交 f2e04c3）
// 照原件：饱和度 × 明度面、色相与透明度滑条、Hex / RGB / HSL / OKLCH 轮换、吸管、与底色的对比度、存色可拖可用 Alt + ← → 挪、Delete 删。
// 行为底座是 UI SDK 的 ColorPicker（拖动、键盘、认 CSS 颜色、单选格）。相对原件：弹层用本库 Popover，不做色块长成面板的裁切动画；把手跟手、不带弹簧；存色去重。
import {
  ColorPicker as PickerRoot,
  ColorPickerArea,
  ColorPickerAreaThumb,
  ColorPickerEyeDropper,
  ColorPickerInput,
  ColorPickerSlider,
  ColorPickerSliderThumb,
  ColorPickerSwatches,
  ColorPickerSwatchItem,
} from '@ui-sdk/react/color-picker'
import { convertColor, parseColor } from '@ui-sdk/react/color'
import { Pipette, Plus } from 'lucide-react'
import { Reorder } from 'motion/react'
import { useRef, useState, type ComponentProps, type KeyboardEvent } from 'react'
import { cn } from '../lib/cn.ts'
import { useClockFrame } from '../lib/use-clock-frame.ts'
import { snappy } from '../lib/motion.ts'
import { Button } from '../primitives/button.tsx'
import { Popover, PopoverContent, PopoverTrigger } from '../primitives/popover.tsx'
import {
  COLOR_FORMATS,
  FORMAT_NAMES,
  contrastOn,
  moveSwatch,
  sameColor,
  saveSwatch,
  toHex,
  writeColor,
  type ColorTextFormat,
  type ContrastGrade,
} from './color-picker-model.ts'

/** UI SDK 交出来的属性原样给 motion 的元素；两边的拖动事件类型不同，只在类型上收窄。 */
type MotionPart<Tag extends 'button' | 'div'> = Omit<
  ComponentProps<Tag>,
  'onDrag' | 'onDragStart' | 'onDragEnd' | 'onAnimationStart' | 'ref' | 'style'
>

/** Most saved colors; saving past it drops the last one. */
const MAX_SWATCHES = 8

export type ColorPickerLabels = {
  /** Accessible name of the area thumb. */
  area: string
  /** Value read on the area thumb, both in percent. */
  areaValue: (saturation: number, brightness: number) => string
  hue: string
  alpha: string
  /** Accessible name of the text field. */
  input: string
  /** Accessible name of the button that switches the notation. */
  format: (name: string) => string
  eyeDropper: string
  /** Accessible name of the row of saved colors. */
  swatches: string
  /** Accessible name of the button that saves the current color. */
  save: string
  /** Words for the contrast readout: a caption and one word per grade; needed with background. */
  contrast?: { caption: string } & Record<ContrastGrade, string>
}

export type ColorPickerProps = Omit<ComponentProps<'button'>, 'value' | 'defaultValue' | 'onChange' | 'type'> & {
  /** Name of the setting, such as "MA20 line". */
  label: string
  /** Any CSS color (controlled). */
  value?: string
  /** Starting color (uncontrolled). */
  defaultValue?: string
  /** Called with a lowercase hex color, eight digits when it is translucent. */
  onValueChange?: (hex: string) => void
  /** The color it will sit on; with it the panel shows the contrast ratio. */
  background?: string
  /** Saved or preset colors under the sliders. */
  swatches?: readonly string[]
  /** Called with the new list after saving, removing or reordering; without it the row is a fixed set of presets. */
  onSwatchesChange?: (swatches: string[]) => void
  /** Texts of the panel (required). */
  labels: ColorPickerLabels
}

/** Color button that opens a panel: area, hue and opacity sliders, a text field in four notations, contrast and saved colors. */
export function ColorPicker({
  label,
  value,
  defaultValue = '#808080', // design-ok: 没给初值时的中性灰，是数据不是皮肤
  onValueChange,
  background,
  swatches: given = [],
  onSwatchesChange,
  labels,
  disabled,
  className,
  children,
  ...props
}: ColorPickerProps) {
  const [format, setFormat] = useState<ColorTextFormat>('hex')
  const [text, setText] = useState(value ?? defaultValue)
  // 受控时以 value 为准：外面改了跟着变，外面拒收也退回原色。
  if (value !== undefined && !sameColor(value, text)) {
    const kept = writeColor(value, format) ?? value
    if (kept !== text) setText(kept)
  }
  const panel = useRef<HTMLDivElement>(null)
  const dragged = useRef(false)

  const hex = toHex(text) ?? text
  const hsv = parseColor(text)
  const [hue, saturation, brightness] = hsv ? convertColor(hsv, 'hsv').coords : [0, 0, 0]
  const contrast = background === undefined ? null : contrastOn(text, background)
  const swatches = [...new Set(given)]
  const editable = onSwatchesChange !== undefined

  const change = (next: string) => {
    setText(next)
    const written = toHex(next)
    if (written && written !== hex) onValueChange?.(written)
  }
  const cycle = () => {
    const next = COLOR_FORMATS[(COLOR_FORMATS.indexOf(format) + 1) % COLOR_FORMATS.length]!
    setFormat(next)
    setText(writeColor(text, next) ?? text)
  }
  const scheduleFrame = useClockFrame()
  const focusSwatch = (color: string | undefined) =>
    scheduleFrame(() => {
      const node = color && panel.current?.querySelector<HTMLElement>(`[data-color="${CSS.escape(color)}"]`)
      ;(node || panel.current?.querySelector<HTMLElement>('.k-color-input'))?.focus()
    })
  const swatchKey = (event: KeyboardEvent, index: number) => {
    if (!editable) return
    const color = swatches[index]!
    if (event.key === 'Delete' || event.key === 'Backspace') {
      event.preventDefault()
      const next = swatches.toSpliced(index, 1)
      onSwatchesChange(next)
      focusSwatch(next[Math.min(index, next.length - 1)])
    } else if (event.altKey && (event.key === 'ArrowLeft' || event.key === 'ArrowRight')) {
      event.preventDefault()
      onSwatchesChange(moveSwatch(swatches, index, event.key === 'ArrowRight' ? 1 : -1))
      focusSwatch(color)
    }
  }

  const item = (color: string, index: number) => (
    <ColorPickerSwatchItem
      key={color}
      value={color}
      data-color={color}
      className="k-color-swatch k-color-chip"
      aria-label={color}
      onKeyDown={(event) => swatchKey(event, index)}
      render={
        // 拖的就是按钮自己：motion 不让从可拖元素里面的按钮上起手。
        editable
          ? (part) => (
              <Reorder.Item
                {...(part as MotionPart<'button'>)}
                as="button"
                value={color}
                transition={snappy}
                dragElastic={0}
                onDragStart={() => (dragged.current = true)}
                onDragEnd={() => scheduleFrame(() => (dragged.current = false))}
              />
            )
          : undefined
      }
    />
  )

  return (
    <PickerRoot
      aria-label={label}
      className="k-color"
      value={text}
      format={format}
      disabled={disabled}
      onValueChange={(next) => change(next)}
    >
      <Popover>
        <PopoverTrigger asChild>
          <Button
            data-slot="color-picker-trigger"
            aria-label={`${label} ${hex}`}
            {...props}
            disabled={disabled}
            className={cn('px-1.5 tabular-nums', className)}
          >
            <span aria-hidden="true" className="k-color-chip k-color-dot" />
            {children === undefined ? hex : children}
          </Button>
        </PopoverTrigger>
        <PopoverContent
          align="start"
          className="k-color-pop"
          aria-label={label}
          onOpenAutoFocus={(event) => {
            event.preventDefault()
            panel.current?.querySelector<HTMLElement>('[role=slider]')?.focus({ preventScroll: true })
          }}
        >
          <div ref={panel} className="k-color-panel">
            <ColorPickerArea className="k-color-area">
              <ColorPickerAreaThumb
                className="k-color-thumb"
                aria-label={labels.area}
                aria-valuetext={labels.areaValue(Math.round(saturation ?? 0), Math.round(brightness ?? 0))}
              />
            </ColorPickerArea>
            <ColorPickerSlider channel="hue" className="k-color-track">
              <ColorPickerSliderThumb
                className="k-color-thumb"
                aria-label={labels.hue}
                aria-valuetext={`${Math.round(hue ?? 0)}°`}
              />
            </ColorPickerSlider>
            <ColorPickerSlider channel="alpha" className="k-color-track">
              <ColorPickerSliderThumb
                className="k-color-thumb"
                aria-label={labels.alpha}
                aria-valuetext={`${Math.round((hsv?.alpha ?? 1) * 100)}%`}
              />
            </ColorPickerSlider>
            <div className="k-color-row">
              <Button
                size="sm"
                variant="ghost"
                className="k-color-format"
                aria-label={labels.format(FORMAT_NAMES[format])}
                onClick={cycle}
              >
                {FORMAT_NAMES[format]}
              </Button>
              <ColorPickerInput className="k-color-input" aria-label={labels.input} />
              <ColorPickerEyeDropper className="k-color-icon k-press-flat" aria-label={labels.eyeDropper}>
                <Pipette size={14} aria-hidden="true" />
              </ColorPickerEyeDropper>
            </div>
            {contrast && labels.contrast ? (
              <p className="k-color-contrast" data-grade={contrast.grade}>
                <span aria-hidden="true" className="k-color-sample" style={{ background }}>
                  Aa
                </span>
                <span>{labels.contrast.caption}</span>
                <b>{contrast.ratio.toFixed(2)}:1</b>
                <span className="k-color-grade">{labels.contrast[contrast.grade]}</span>
              </p>
            ) : null}
            {editable || swatches.length > 0 ? (
              <div className="k-color-row">
                {editable ? (
                  <button
                    type="button"
                    className="k-color-icon k-press-flat"
                    aria-label={labels.save}
                    onClick={() => onSwatchesChange(saveSwatch(swatches, hex, MAX_SWATCHES))}
                  >
                    <Plus size={14} aria-hidden="true" />
                  </button>
                ) : null}
                <ColorPickerSwatches
                  aria-label={labels.swatches}
                  className="k-color-swatches"
                  onClickCapture={(event) => {
                    if (dragged.current) event.stopPropagation()
                  }}
                  render={
                    editable
                      ? (part) => (
                          <Reorder.Group
                            {...(part as MotionPart<'div'>)}
                            as="div"
                            axis="x"
                            values={swatches}
                            onReorder={onSwatchesChange}
                          />
                        )
                      : undefined
                  }
                >
                  {swatches.map(item)}
                </ColorPickerSwatches>
              </div>
            ) : null}
          </div>
        </PopoverContent>
      </Popover>
    </PickerRoot>
  )
}
