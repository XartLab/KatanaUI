// SPDX-License-Identifier: MIT
// 编号旁注（#376 HUD 组件族 B）：研读复盘用的「Tufte 小多图纸面」里，正文旁边的一列编号短注——编号、时间、正文、级别灯。
// 版式取自 Tufte 的 sidenote（正文里一个上标号，页边对应一条注），实现原创；方向样张 direction-previews/dir-2（右栏「旁注 · 最近四条」）。
// 互链：正文（NarrativeLede、RunnerBoard）里的上标号用 SidenoteRef，href 指 #<注的 id>、aria-describedby 指同一个 id，读屏念上标时连注一起念；
// 注本身 tabIndex=-1，点上标跳过来时焦点落在注上（:target 画一道 2px 焦点线）。id 由调用方给，页内唯一。
// 级别：warn / danger 一律带词（异常不只靠颜色）；词用正文色，灯带颜色——Paper 下琥珀小字放在纸上不到 4.5:1（3.62），只 danger 的词上色（5.15）。
// 文字全由调用方传，包里没有语言。
import type { ReactNode } from 'react'
import { cn } from '../../lib/cn.ts'
import type { Severity } from '../../lib/severity.ts'
import { Led } from '../../katana/led.tsx'

export type Sidenote = {
  /**
   * Element id of the note, unique on the page; superscripts link to it with href and aria-describedby.
   * 注的元素 id（页内唯一）：上标用 href="#id" 与 aria-describedby 指它。
   */
  id: string
  /**
   * The number or letter shown before the note and in the superscript, such as 1.
   * 编号（注前与上标里同一个字），如「1」。
   */
  mark: string
  /**
   * Time text, already formatted by the caller, such as 14:26:58.
   * 时间（调用方写好），如「14:26:58」。
   */
  time?: string
  /** The note itself. 正文。 */
  text: ReactNode
  /**
   * Level: neutral (default, no light), ok, warn or danger; warn and danger always show their word from labels.levels.
   * 级别：neutral（默认，不画灯）、ok、warn、danger；warn 与 danger 一定带词（labels.levels）。
   */
  level?: Severity
}

export type SidenotesLabels = {
  /**
   * One word per level, shown beside the light for warn and danger and used as the light's accessible name.
   * 每级一个词：warn、danger 时写在灯旁，也是灯的读屏名，如「警告」「异常」。
   */
  levels: Readonly<Record<Severity, string>>
  /** Text when there are no notes. 没有注时的一行字。 */
  empty: string
}

export type SidenotesProps = {
  /** Notes from top to bottom. 从上到下的注。 */
  notes: readonly Sidenote[]
  /** Accessible name of the list (required). 列表的读屏名。 */
  label: string
  /** Visible heading above the list, such as "Sidenotes · last four". 列表上方的小标题，可省。 */
  title?: ReactNode
  /** Texts for levels and the empty state. 级别词与空态。 */
  labels: SidenotesLabels
  /** Extra class on the root. 根上加的类。 */
  className?: string
}

/** Levels that must carry a word (anomalies are never color only). 要带词的级别。 */
const WORDED: ReadonlySet<Severity> = new Set(['warn', 'danger'])

export function Sidenotes({ notes, label, title, labels, className }: SidenotesProps) {
  return (
    <section className={cn('k-sn', className)} data-slot="sidenotes" aria-label={label}>
      {title === undefined ? null : <h3 className="k-sn-title">{title}</h3>}
      {notes.length === 0 ? (
        <p className="k-sn-empty" data-slot="sidenotes-empty">
          {labels.empty}
        </p>
      ) : (
        <ol className="k-sn-list">
          {notes.map((note) => {
            const level = note.level ?? 'neutral'
            return (
              <li
                key={note.id}
                id={note.id}
                tabIndex={-1}
                className="k-sn-item"
                data-level={level}
                data-slot="sidenote"
              >
                <span className="k-sn-mark" aria-hidden="true">
                  {note.mark}
                </span>
                <div className="k-sn-body">
                  {(level !== 'neutral' || note.time !== undefined) && (
                    <div className="k-sn-meta">
                      {level !== 'neutral' && (
                        <span className="k-sn-led" aria-hidden={WORDED.has(level) ? true : undefined}>
                          <Led tone={level} small label={labels.levels[level]} />
                        </span>
                      )}
                      {WORDED.has(level) && <span className="k-sn-level">{labels.levels[level]}</span>}
                      {note.time === undefined ? null : <span className="k-sn-time">{note.time}</span>}
                    </div>
                  )}
                  <div className="k-sn-text">{note.text}</div>
                </div>
              </li>
            )
          })}
        </ol>
      )}
    </section>
  )
}

export type SidenoteRefProps = {
  /** The id of the Sidenote this points to. 指向的注的 id。 */
  id: string
  /** The number shown, same as the note's mark. 上标里的编号（同注的 mark）。 */
  mark: string
  /**
   * Render a plain superscript without a link, for use inside an interactive row (the row carries aria-describedby instead).
   * 只画上标、不画链接：放在可交互的行里时用（链接不能套在 option 里），由行自己挂 aria-describedby。
   */
  plain?: boolean
}

/** A superscript number that links to a Sidenote (href #id, aria-describedby id). 正文里的上标注号。 */
export function SidenoteRef({ id, mark, plain }: SidenoteRefProps) {
  return (
    <sup className="k-sn-ref" data-slot="sidenote-ref" data-note={id}>
      {plain ? (
        mark
      ) : (
        <a href={`#${id}`} aria-describedby={id}>
          {mark}
        </a>
      )}
    </sup>
  )
}
