// SPDX-License-Identifier: MIT
import { DateInput, DateInputSegment } from '@ui-sdk/react/date-input'
import { CalendarDays } from 'lucide-react'
import { useState, type FocusEvent } from 'react'
import { cn } from '../lib/cn.ts'
import { Button } from '../primitives/button.tsx'
import { Popover, PopoverContent, PopoverTrigger } from '../primitives/popover.tsx'
import { MonthCalendar, renderSegments, useCalendarFocus } from './date-parts.tsx'
import type { CalendarEventProps } from './calendar-events.tsx'
import {
  canApplyRange,
  matchPreset,
  NO_PICK,
  presetAvailable,
  presetRange,
  RANGE_PRESETS,
  rangeStatus,
  sameRange,
  type DateRange,
  type RangePick,
  type RangePreset,
  type WeekStart,
} from './date-range-model.ts'

// 功能参照 Arc Date range picker（uiarc.dev，2026-11-14 读：双月日历加预设），实现原创；样子沿用 DateTimeInput 的日历皮肤（theme/date-time.css 的 .k-cal*）加 theme/date-range.css。
// 行为底座是 UI SDK 的 DateInput 与 Calendar（mode="range"，双月；@ui-sdk/react，Apache-2.0，#263 从 react-aria 换来；键盘、读屏、日期运算都是它的）。没有用它的整件 DatePicker：
// 它的输入是整个文本框、不是逐段打字，样子要变；浮层材质、入场动效、焦点归还也是我们的 Popover 管。
// 值是字符串（YYYY-MM-DD 一对，起止都含），按哪个时区解读由调用方定；今天由调用方传，件里不读时钟。
// 两种提交方式（commit）：immediate（默认）点完终点、点预设就上报并收起；apply（#192）先挑、再应用——日历里的改动放草稿，
// 弹层脚上写状态（选第一天 / 已选 N 天）、有「清除」「应用」，点「应用」才上报并收起，Esc 或点外面收起丢草稿。
// 交互借自 Jamie Merrill 的 Date range picker（x.com/Jamie_Merrill/status/2120075066092462477，2026-11-24 逐帧看），只借交互，样子沿用本件。
// 默认不改成 apply：apply 要四条新文案（包里不写字），改默认会让现有调用点编译不过、行为也变。

export type DateRangeLabels = {
  /** 起点、终点日期框的读屏名。 */
  start: string
  end: string
  /** 日历按钮的读屏名与日历弹层的名字。 */
  pickRange: string
  calendar: string
  previousMonth: string
  nextMonth: string
  /** 预设组的读屏名，与每个预设、「自定义」的字。 */
  presets: string
  preset: Readonly<Record<RangePreset, string>>
  custom: string
}

/** commit="apply" 时多要的文案：脚上的状态字与两颗钮。 */
export type DateRangeApplyLabels = {
  /** 状态字：还没点第一天。 */
  pickFirst: string
  /** 状态字：已选 days 天（含首尾，数的是日历上高亮的格数）。带数字的文案一律传函数，英文要在里面处理单复数（1 day / 3 days）。 */
  selected: (days: number) => string
  /** 脚上两颗钮的字。 */
  apply: string
  clear: string
}

type DateRangePickerBaseProps = CalendarEventProps & {
  /** The current range (inclusive YYYY-MM-DD pair); null means nothing picked. */
  value: DateRange | null
  /** Called with a valid range once both ends are filled and start ≤ end (typing, calendar or a preset). */
  onValueChange?: (range: DateRange) => void
  /** Old name of onValueChange, kept for one release. @deprecated Use onValueChange. */
  onValue?: (range: DateRange) => void
  /** 今天（YYYY-MM-DD，按应用的显示时区算好）：预设从它算。 */
  today: string
  /** 一周从哪天起，默认周一。 */
  weekStart?: WeekStart
  /** 能选的最早、最晚日期（YYYY-MM-DD）。 */
  min?: string
  max?: string
  /** 给日期各段与日历的语言（顺序）：中文界面 zh-CN，英文界面 en-CA。 */
  locale: string
  className?: string
}

export type DateRangePickerProps = DateRangePickerBaseProps &
  (
    | {
        /** immediate（默认）：点完终点、点预设就上报并收起。apply：改动先放草稿，点「应用」才上报并收起，Esc 或点外面丢掉草稿。 */
        commit?: 'immediate'
        labels: DateRangeLabels & Partial<DateRangeApplyLabels>
      }
    | { commit: 'apply'; labels: DateRangeLabels & DateRangeApplyLabels }
  )

const monthOf = (day: string) => day.slice(0, 7)
const ordered = (a: string, b: string): DateRange => (a <= b ? { start: a, end: b } : { start: b, end: a })

/** Date range field: two typed date fields, a two-month calendar and presets (today, this week, this month, year to date). */
export function DateRangePicker({
  value,
  onValueChange,
  onValue: legacyOnValue,
  today,
  weekStart = 'mon',
  min,
  max,
  commit = 'immediate',
  labels,
  locale,
  className,
  events,
  insight,
}: DateRangePickerProps) {
  const onValue = (range: DateRange) => (onValueChange ?? legacyOnValue)?.(range)
  const apply = commit === 'apply'
  // 类型已保证 commit="apply" 时带齐了这几条文案；immediate 时只在 apply 的分支里读。
  const text = labels as DateRangeLabels & DateRangeApplyLabels
  const [open, setOpen] = useState(false)
  // 两个框是分开打字的：只填了一头、或起点晚于终点时，先存在这里，凑成合法区间才上报。
  const [pending, setPending] = useState<{
    source: DateRange | null
    start: string
    end: string
  } | null>(null)
  if (pending && !sameRange(pending.source, value)) setPending(null)
  const calendarFocus = useCalendarFocus()
  // apply：草稿（完整区间）、正在挑的起点（UI SDK 的 anchor）、鼠标或键盘所在的日子（算悬停预览的天数）、显示的月份（预设要把日历带到它的月份）。
  const [draft, setDraft] = useState<DateRange | null>(null)
  const [anchor, setAnchor] = useState<string | null>(null)
  const [probe, setProbe] = useState<string | null>(null)
  const [focused, setFocused] = useState<string | null>(null)
  const [month, setMonth] = useState(monthOf(today))
  // 换 key 重挂日历：丢掉挑到一半的起点（UI SDK 没有对外清 anchor 的接口）。
  const [round, setRound] = useState(0)
  // 打开那一刻（以及草稿最后一次跟着外部值走时）的 value：草稿还等于它，就说明用户没动过。
  const [seed, setSeed] = useState<DateRange | null>(null)
  const live = apply && open
  const pick: RangePick = anchor ? { anchor, preview: ordered(anchor, probe ?? anchor) } : NO_PICK

  // 弹层开着时外部改了 value（URL、别的面板、「回到今天」）：草稿没动过（还等于 seed）就跟着变，动过就保留；正在点选（有起点）也算动过，不跟。
  // 在渲染里调整状态（React「根据 props 调整 state」的写法），框与状态字不闪一帧旧值；这时不更新 seed，放弃挑选后下一次渲染再跟上。
  if (live && !anchor && !sameRange(seed, value)) {
    setSeed(value)
    if (sameRange(draft, seed)) {
      setDraft(value)
      setMonth(monthOf(value?.start || today))
    }
  }

  const shown = live
    ? anchor
      ? { start: anchor, end: '' }
      : { start: draft?.start ?? '', end: draft?.end ?? '' }
    : (pending ?? { start: value?.start ?? '', end: value?.end ?? '' })
  const { start, end } = shown
  const shownRange = live ? draft : value
  const active = matchPreset(shownRange, today, weekStart)

  // YYYY-MM-DD 字符串按字典序就是日期序。
  const edit = (next: { start: string; end: string }) => {
    const valid = next.start && next.end && next.start <= next.end
    if (live) {
      if (valid) setDraft({ start: next.start, end: next.end })
      return
    }
    if (valid) {
      setPending(null)
      onValue({ start: next.start, end: next.end })
    } else setPending({ ...next, source: value })
  }
  const choose = (range: DateRange) => {
    setPending(null)
    onValue(range)
    setOpen(false)
  }
  const dropPick = () => {
    if (!anchor) return
    setAnchor(null)
    setProbe(null)
    setRound((n) => n + 1)
  }
  // apply 打开时草稿从当前值起、日历开在它的月；关上（Esc、点外面、应用）都不留痕，下次打开重新来。
  const onOpenChange = (next: boolean) => {
    if (next && apply) {
      setDraft(value)
      setSeed(value)
      setAnchor(null)
      setProbe(null)
      setMonth(monthOf(value?.start || today))
    }
    setOpen(next)
  }
  const pickPreset = (preset: RangePreset) => {
    const range = presetRange(preset, today, weekStart)
    if (!range) return
    if (!apply) return choose(range)
    // apply：预设也只是改草稿，日历翻到它的月份，等「应用」。
    dropPick()
    setDraft(range)
    setMonth(monthOf(range.start))
  }
  // 挑到一半离开日历（Tab 走、点脚上的钮、点预设）：放弃这次挑选，不替用户补终点。
  const leaveCalendar = (event: FocusEvent<HTMLDivElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) dropPick()
  }
  // 脚上看得见的状态字跟着悬停走；读屏播报的那份只在点选后更新（点起点、点终点、预设、清除），悬停不播报。
  const status = rangeStatus(draft, pick)
  const spoken = rangeStatus(draft, anchor ? { anchor, preview: null } : NO_PICK)
  const say = (s: typeof status) => (s.kind === 'first' ? text.pickFirst : text.selected(s.days))

  const calendar = (
    <MonthCalendar
      key={round}
      events={events}
      insight={insight}
      className="k-rcal"
      mode="range"
      months={2}
      locale={locale}
      labels={labels}
      aria-label={labels.calendar}
      controller={calendarFocus.controller}
      today={today}
      value={live ? (draft ? [draft.start, draft.end] : null) : start && end ? [start, end] : null}
      // 没选区间时开在 today（调用方传的「今天」）所在的月：原来留空，日历退回机器的真实日期，传了 today 也不听，日期一过月测试就找不到日格。
      {...(apply ? { month, onMonthChange: setMonth } : { defaultMonth: monthOf(start || today) })}
      min={min || undefined}
      max={max || undefined}
      weekStartsOn={weekStart === 'sun' ? 0 : 1}
      onAnchorChange={(next) => {
        setAnchor(next)
        setProbe(next)
      }}
      onFocusedChange={(day) => {
        setFocused(day)
        setProbe(day)
      }}
      onHoverDay={apply ? (day) => setProbe(day ?? focused) : undefined}
      onValueChange={(range) => {
        if (!Array.isArray(range) || range.length !== 2) return
        const next = { start: range[0]!, end: range[1]! }
        if (apply) setDraft(next)
        else choose(next)
      }}
    />
  )

  return (
    <span className={cn('k-dr', className)}>
      <DateInput
        aria-label={labels.start}
        className="k-dt-field k-dt-input"
        locale={locale}
        value={start || null}
        min={min || undefined}
        max={end || max || undefined}
        onValueChange={(day) => edit({ start: day ?? '', end })}
      >
        {({ segments }) => renderSegments(segments, DateInputSegment, labels.start)}
      </DateInput>
      <span className="k-dr-dash" aria-hidden="true">
        –
      </span>
      <DateInput
        aria-label={labels.end}
        className="k-dt-field k-dt-input"
        locale={locale}
        value={end || null}
        min={start || min || undefined}
        max={max || undefined}
        onValueChange={(day) => edit({ start, end: day ?? '' })}
      >
        {({ segments }) => renderSegments(segments, DateInputSegment, labels.end)}
      </DateInput>
      <Popover open={open} onOpenChange={onOpenChange}>
        <PopoverTrigger className="k-dt-pick" aria-label={labels.pickRange}>
          <CalendarDays size={14} aria-hidden />
        </PopoverTrigger>
        <PopoverContent
          appearance={{ variant: 'menu' }}
          side="bottom"
          align="start"
          sideOffset={4}
          className="k-dr-pop"
          aria-label={labels.calendar}
          onOpenAutoFocus={calendarFocus.onOpenAutoFocus}
        >
          <div className="k-dr-presets" role="group" aria-label={labels.presets}>
            {RANGE_PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                className="k-dr-preset k-press-flat"
                aria-pressed={active === preset}
                // 越界的预设禁用（不裁剪）：整段在 min / max 里才能点。
                disabled={!presetAvailable(preset, today, weekStart, min, max)}
                onClick={() => pickPreset(preset)}
              >
                {labels.preset[preset]}
              </button>
            ))}
            {shownRange && active === null && (
              <span className="k-dr-preset" data-custom aria-current="true">
                {labels.custom}
              </span>
            )}
          </div>
          {apply ? (
            <div className="k-dr-main">
              <div onBlur={leaveCalendar}>{calendar}</div>
              <footer className="k-dr-foot">
                <span className="k-dr-status" data-slot="date-range-status" aria-hidden="true">
                  {say(status)}
                </span>
                <span className="sr-only" role="status" aria-live="polite" aria-atomic="true">
                  {say(spoken)}
                </span>
                <Button
                  type="button"
                  size="sm"
                  onClick={() => {
                    dropPick()
                    setDraft(null)
                  }}
                >
                  {text.clear}
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="primary"
                  disabled={!canApplyRange(draft, pick)}
                  onClick={() => draft && canApplyRange(draft, pick) && choose(draft)}
                >
                  {text.apply}
                </Button>
              </footer>
            </div>
          ) : (
            calendar
          )}
        </PopoverContent>
      </Popover>
    </span>
  )
}
