// SPDX-License-Identifier: MIT
/**
 * Optional event dots and an insight line for the package's calendars (Calendar, DateTimeInput, DateRangePicker, TradingDatePicker).
 * 日历的可选能力（#226）：有事件的日子在格子下画小点，悬停或键盘聚焦读出当天的事，日历底部一条「洞察」（图标加一句话）。
 * 交互借自 Jamie Merrill 的 Date picker 洞察（x.com/Jamie_Merrill/status/2111541583782780961，2026-11-24 逐帧看：格子下小点、底栏图标加一句说明），
 * 只借交互；样子沿用日历皮肤（theme/date-time.css 的 .k-cal*），加的规则在 theme/calendar-events.css。
 * 不新建日历：四个日历都经 date-parts.tsx 的 MonthCalendar，它调一次 useCalendarEvents，日格内容换成 view.content(day)、格子属性并上 view.cellProps(day)、格子表后面放 view.foot。
 * 不传 events 与 insight 时，格子没有多余的属性与节点，foot 是 null，DOM 与截图都不变。
 * 事件与文字全由调用方给（财报、宏观数据、除权、期权到期、半日市这类；包里不带语言，日期与列表的写法按 locale 由 Intl 出）；件里不读时钟。
 * 读屏：有事件的格子经 aria-describedby 读到当天的事；格子下的点与读数行是给眼睛的，对读屏隐藏，免得念两遍。
 */
import { Sparkles } from 'lucide-react'
import { useId, useState, type CSSProperties, type ReactNode } from 'react'
import { statusColor } from '../lib/severity.ts'
import {
  dayLabel,
  describeEvents,
  dotsOf,
  eventsOn,
  moreOf,
  type CalendarEventSource,
  type CalendarInsight,
} from './calendar-events-model.ts'

export type { CalendarDayEvent, CalendarEventSource, CalendarInsight } from './calendar-events-model.ts'

/** 四个日历共有的两个可选 prop。 */
export type CalendarEventProps = {
  /** Events by day (a YYYY-MM-DD table or a lookup function): days with events get dots, hover or focus reads them out. */
  events?: CalendarEventSource
  /** One line under the calendar: an icon and a sentence, for example "Avoided the 11-27 half day". */
  insight?: CalendarInsight
}

type Options = CalendarEventProps & {
  /** BCP 47 locale for the day and the list wording. */
  locale: string
  /** The selected day (YYYY-MM-DD): its events show in the read-out while nothing is hovered or focused. */
  selected?: string | null
}

/** What `useCalendarEvents` gives a calendar. */
export type CalendarEventsView = {
  /** Extra attributes and handlers for a day cell (merge `aria-describedby` with the cell's own). */
  cellProps: (day: string, describedBy?: string) => Record<string, unknown>
  /** What a day cell shows after its number: the dots and the hidden description; null on days without events. */
  content: (day: string) => ReactNode
  /** Goes right after the calendar grid(s); null when neither events nor insight was passed. */
  foot: ReactNode
}

const toneStyle = (tone: Parameters<typeof statusColor>[0]) => ({ '--k-cal-dot': statusColor(tone) }) as CSSProperties

/** Event dots, hover and focus read-out, and an insight line for a calendar; see the file comment. */
export function useCalendarEvents({ events, insight, locale, selected }: Options): CalendarEventsView {
  const id = useId()
  const [hover, setHover] = useState<string | null>(null)
  const [focus, setFocus] = useState<string | null>(null)
  const on = Boolean(events || insight)
  const descId = (day: string) => `${id}-${day}`

  const cellProps: CalendarEventsView['cellProps'] = (day, describedBy) => {
    if (!on) return {}
    const found = eventsOn(events, day)
    // 离开时只清自己：别的格子已经接上就不动。
    const track = {
      onPointerEnter: () => setHover(day),
      onPointerLeave: () => setHover((now) => (now === day ? null : now)),
      onFocus: () => setFocus(day),
      onBlur: () => setFocus((now) => (now === day ? null : now)),
    }
    if (found.length === 0) return track
    return {
      ...track,
      'data-has-events': '',
      'aria-describedby': [describedBy, descId(day)].filter(Boolean).join(' '),
    }
  }

  const content: CalendarEventsView['content'] = (day) => {
    const found = eventsOn(events, day)
    if (found.length === 0) return null
    return (
      <>
        <span className="k-cal-dots" aria-hidden="true">
          {dotsOf(found).map((tone, index) => (
            <span key={index} className="k-cal-dot" data-tone={tone} style={toneStyle(tone)} />
          ))}
          {moreOf(found) ? (
            <span className="k-cal-more" data-slot="calendar-more">
              +
            </span>
          ) : null}
        </span>
        <span id={descId(day)} className="sr-only">
          {describeEvents(found, locale)}
        </span>
      </>
    )
  }

  if (!on) return { cellProps, content, foot: null }

  const shownDay = hover ?? focus ?? selected ?? null
  const shown = shownDay ? eventsOn(events, shownDay) : []
  const foot = (
    <div className="k-cal-foot" data-slot="calendar-foot">
      {events ? (
        <p
          className="k-cal-readout"
          data-slot="calendar-readout"
          aria-hidden="true"
          title={shownDay && shown.length > 0 ? describeEvents(shown, locale) : undefined}
        >
          {shownDay && shown.length > 0 ? (
            <>
              <span className="k-cal-readout-day">{dayLabel(shownDay, locale)}</span>
              <span className="k-cal-readout-items">
                {shown.map((event) => (
                  <span key={event.id ?? event.label} className="k-cal-readout-item">
                    <span
                      className="k-cal-dot"
                      data-tone={event.tone ?? 'neutral'}
                      style={toneStyle(event.tone ?? 'neutral')}
                    />
                    {event.label}
                  </span>
                ))}
              </span>
            </>
          ) : null}
        </p>
      ) : null}
      {insight ? (
        <p className="k-cal-insight" data-slot="calendar-insight" data-tone={insight.tone ?? 'neutral'}>
          <span className="k-cal-insight-icon" aria-hidden="true" style={toneStyle(insight.tone ?? 'neutral')}>
            {insight.icon ?? <Sparkles size={14} />}
          </span>
          <span>{insight.text}</span>
        </p>
      ) : null}
    </div>
  )
  return { cellProps, content, foot }
}
