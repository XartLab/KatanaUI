// SPDX-License-Identifier: MIT
// 改自 Arc time-picker（https://github.com/kuratlielia/uiarc ，registry/components/time-picker，MIT，Copyright (c) 2026 Elia Kuratli；v2 提交 f2e04c3）
// 照原件：按步长列出时刻、打开时当前值居中、↑ ↓ 首尾相接、Home / End 到头尾、Enter 选中并收起。
// 相对原件：框不是只读的下拉钮，是 DateTimeInput 同一套分段输入（能打 09:31 这种不在格上的值）；列表用本库的 ListBox；只有 24 小时制；加了时段范围，可跨零点。
import { TimeInput, TimeInputSegment } from '@ui-sdk/react/time-input'
import { Clock } from 'lucide-react'
import { useRef, useState, type ComponentProps, type KeyboardEvent } from 'react'
import { cn } from '../lib/cn.ts'
import { Popover, PopoverContent, PopoverTrigger } from '../primitives/popover.tsx'
import { renderSegments } from './date-parts.tsx'
import { ListBox } from './list-box.tsx'
import { inRange, nearestOption, timeOptions, type TimeRange } from './time-picker-model.ts'

export type TimePickerLabels = {
  /** Accessible name of the clock button. */
  pick: string
  /** Accessible name of the list of times. */
  list: string
}

export type TimePickerProps = Omit<ComponentProps<'span'>, 'defaultValue' | 'onChange' | 'children'> &
  Pick<ComponentProps<'button'>, 'disabled'> & {
    /** Accessible name of the field. */
    label: string
    /** The time as HH:mm, or an empty string while incomplete (controlled). */
    value?: string
    /** Starting time (uncontrolled). */
    defaultValue?: string
    /** Called with the new time, or an empty string when a segment is cleared. */
    onValueChange?: (value: string) => void
    /** Bounds and spacing of the listed times; typed times outside the bounds are marked invalid. */
    range?: TimeRange
    /** Height: md is 30px (the default), sm is 26px. */
    size?: 'sm' | 'md'
    /** Texts: pick and list (required). */
    labels: TimePickerLabels
    /** Locale for the segments: zh-CN or en-CA. */
    locale: string
  }

const optionsIn = (root: HTMLElement | null) => [...(root?.querySelectorAll<HTMLElement>('[role=option]') ?? [])]

/** 24-hour time field typed segment by segment, with a list of times at a fixed step. */
export function TimePicker({
  label,
  value,
  defaultValue = '',
  onValueChange,
  range,
  size = 'md',
  labels,
  locale,
  disabled,
  className,
  onKeyDown,
  ...props
}: TimePickerProps) {
  const [inner, setInner] = useState(defaultValue)
  const [open, setOpen] = useState(false)
  const panel = useRef<HTMLDivElement>(null)
  const time = value ?? inner
  const options = timeOptions(range)
  const invalid = time !== '' && !inRange(time, range)
  const update = (next: string) => {
    if (value === undefined) setInner(next)
    if (next !== time) onValueChange?.(next)
  }

  const focusCurrent = () => {
    const at = options.indexOf(nearestOption(options, time) ?? '')
    const row = optionsIn(panel.current)[at]
    const list = row?.closest<HTMLElement>('[role=listbox]')
    if (!row || !list) return
    row.focus({ preventScroll: true })
    // 不用 getBoundingClientRect：弹层正在缩放进场，量出来偏小。
    const top = row.offsetTop - (row.offsetParent === list ? 0 : list.offsetTop)
    list.scrollTop = top - (list.clientHeight - row.offsetHeight) / 2
  }
  const wrap = (event: KeyboardEvent) => {
    const rows = optionsIn(panel.current)
    const last = rows.length - 1
    const at = rows.indexOf(document.activeElement as HTMLElement)
    const to = event.key === 'ArrowDown' && at === last ? 0 : event.key === 'ArrowUp' && at === 0 ? last : -1
    if (to < 0) return
    event.preventDefault()
    event.stopPropagation()
    rows[to]?.focus()
  }
  // 点中或 Enter 已选的那一格，ListBox 不回调；收起由这里统一管。
  const closeOnPick = (event: { target: EventTarget }) => {
    if ((event.target as Element).closest('[role=option]')) setOpen(false)
  }

  return (
    <span
      data-slot="time-picker"
      {...props}
      className={cn('k-dt', size === 'sm' && 'sm', disabled && 'opacity-45', className)}
      onKeyDown={(event) => {
        onKeyDown?.(event)
        if (event.defaultPrevented || disabled || !event.altKey || event.key !== 'ArrowDown') return
        event.preventDefault()
        setOpen(true)
      }}
    >
      <TimeInput
        aria-label={label}
        className="k-dt-field k-dt-time k-dt-input"
        locale={locale}
        hourCycle={24}
        granularity="minute"
        disabled={disabled}
        aria-invalid={invalid || undefined}
        data-invalid={invalid ? '' : undefined}
        value={time || null}
        onValueChange={(next) => update(next ?? '')}
      >
        {({ segments }) => renderSegments(segments, TimeInputSegment, label)}
      </TimeInput>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger className="k-dt-pick" aria-label={labels.pick} disabled={disabled}>
          <Clock size={14} aria-hidden="true" />
        </PopoverTrigger>
        <PopoverContent
          appearance={{ variant: 'menu' }}
          align="end"
          sideOffset={4}
          aria-label={labels.list}
          className="k-dt-pop w-32 overflow-hidden"
          onOpenAutoFocus={(event) => {
            event.preventDefault()
            focusCurrent()
          }}
        >
          <div
            ref={panel}
            onKeyDownCapture={wrap}
            onClick={closeOnPick}
            onKeyDown={(event) => {
              if (event.key === 'Enter' || event.key === ' ') closeOnPick(event)
            }}
          >
            <ListBox
              label={labels.list}
              maxHeight={248}
              className="tabular-nums"
              items={options.map((option) => ({ id: option, label: option }))}
              value={options.includes(time) ? [time] : []}
              onValueChange={([next]) => next && update(next)}
            />
          </div>
        </PopoverContent>
      </Popover>
    </span>
  )
}
