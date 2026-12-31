// SPDX-License-Identifier: MIT
import type { ReactNode } from 'react'
import { cn } from '../lib/cn.ts'
import { useRovingRows } from '../lib/roving-rows.ts'
import { HoverCard, HoverCardContent, HoverCardTrigger } from '../primitives/hover-card.tsx'
import { Sparkline } from '../quotes/sparkline.tsx'
import { normalizeStreak, type StreakValue } from './badge-model.ts'
import { cnLabelsZh, type ThemeCardLabels } from './labels.ts'
import { StreakBadge } from './streak-badge.tsx'
import { parseClock, formatClock } from './session.ts'
import { DASH } from './value.ts'
import { formatCnAmount } from './format.ts'

// 题材卡（#110，信息结构取自复盘吧看盘工作台的题材异动，样子是 Graphite 的）：卡头是序号、题材名与两枚小胶囊（几只涨停、最高几板），
// 一行催化（省略号截断，悬停看全文与来源；#434 起悬停是 HoverCard：全文、来源（可带链接）与时刻，读屏在原位就读到全文与来源），成员表（涨停时间、名称、连板徽标），卡脚「查看 n 只涨停」。多张卡用 ThemeCards 横排；排序由调用方排。
// 不带文案语言：字走 labels（默认简体中文）。取不到写「—」。不画样本数据。
// #277（照复盘吧寻龙看盘的最强题材卡，2026-11-30 读：家数、最高板、成交、代表）：卡可选中（卡头是按钮，选中的卡描边加底色）、
// 题材成交额一行加一根条（条长 = 这张卡的成交额 ÷ 这一排里最大的）、成员行带分时迷你线。三样都是给了才画，不给跟以前一样。

export type ThemeMember = {
  /** Unique stock code. */
  code: string
  /** Stock display name. */
  name: string
  /**
   * First seal time in HH:mm or HH:mm:ss; pass null when unknown and the row shows a dash.
   * 涨停（首次封板）时刻，「09:36」；取不到传 null，行上写「—」。
   */
  time?: string | null
  /** Last seal time, if known. */
  lastSeal?: string | null
  /** Number of breaks. Leave unknown counts unset. */
  openCount?: number | null
  /** Outstanding limit-up bid amount in yuan. */
  sealAmount?: number | null
  /** Full reason for the limit-up move. */
  reason?: string | null
  /** Board count or streak details. */
  streak?: number | StreakValue | null
  /**
   * Intraday line of this member, oldest first; fewer than two points draws a dash.
   * 这只票当天的分时走势（一列数，从早到晚）；不到两个点写「—」。这张卡里有成员给了才多这一列。
   */
  spark?: readonly number[] | null
}

export type ThemeCatalyst = {
  /** The catalyst sentence. 催化那一句。 */
  text: string
  /** Where it came from (outlet or notice name). 来源名。 */
  source?: string
  /**
   * Link of the source; the source name is shown as a link beside the catalyst line (reachable by keyboard and touch) and in the hover card, opening in a new tab.
   * 来源链接；给了催化行旁就多一个来源名链接（键盘与触屏能点到），悬停卡里的来源也是链接（新标签页打开）。#434
   */
  href?: string
  /**
   * When the sentence was written or published ("08:42" or "2026-12-13 08:42"), shown after the source.
   * 这句写于 / 发布于几时，写在来源后面。#434
   */
  time?: string
}

export type ThemeCardData = {
  /** Stable key of the theme. */
  key: string
  /** Theme name. */
  name: string
  /**
   * Number of limit-up stocks; counted from the members when omitted, null writes a dash.
   * 涨停家数；不给就数成员；null 写「—」。
   */
  limitUpCount?: number | null
  /** First-board count. Omit to hide or pass null for unknown. */
  firstBoardCount?: number | null
  /** Broken-board count, independent of the displayed members. */
  brokenCount?: number | null
  /**
   * Highest board; taken from the members when omitted, and nothing is drawn below two boards.
   * 最高几板；不给就取成员里的最高板；两板以下不画胶囊。
   */
  highestBoard?: number | null
  /**
   * The catalyst line with its source; null or empty writes a dash.
   * 催化：一句话与来源；null 或空写「—」。
   */
  catalyst?: ThemeCatalyst | null
  /**
   * Why the catalyst is unavailable (shown on hover).
   * 催化取不到的原因（悬停）。
   */
  catalystReason?: string
  /**
   * Turnover value of the theme in CNY; draws an amount row with a bar when given, null writes a dash.
   * 题材成交额（元）；给了就画「成交 x 亿」一行加一根条，null 写「—」，不给不画这一行。
   */
  amount?: number | null
  /** Member stocks in display order. */
  members: readonly ThemeMember[]
}

export type ThemeCardProps = {
  /**
   * The theme to show: name, counts, catalyst and members.
   * 这张卡的题材：名称、家数、催化与成员。
   */
  theme: ThemeCardData
  /**
   * Position number shown before the name (written 01, 02…); omit for none.
   * 序号（写成 01、02…）；不给就不画。
   */
  index?: number
  /**
   * Whether this card is the picked one: outlined, and its head button reads as pressed.
   * 这张卡是不是选中的：描边加底色，卡头按钮读作按下。
   */
  selected?: boolean
  /**
   * Called with the theme key when the card head is picked; with it the head (index and name) is a button.
   * 点卡头的回调（题材 key）；给了卡头（序号与题材名）就是按钮。再点选中的卡也会调，取消选中由调用方决定。
   */
  onSelect?: (key: string) => void
  /**
   * Length of the amount bar, 0 to 1: this card's amount over the largest in the row. ThemeCards fills it in.
   * 成交额条的长度（0 到 1）：这张卡的成交额 ÷ 这一排里最大的；ThemeCards 会算好传进来，单张卡不给就画满。
   */
  amountShare?: number
  /**
   * Called by the footer button with the theme key; without it the footer is plain text.
   * 卡脚按钮的回调（题材 key）；不给卡脚就是普通文字。
   */
  onOpen?: (key: string) => void
  /**
   * Called when a member row is picked; without it the rows are plain.
   * 点成员行的回调；不给成员行就是普通行。
   */
  onSelectMember?: (member: ThemeMember, theme: ThemeCardData) => void
  /** Decorative mark before a member's name, for example the company logo. Return null for none. */
  memberMark?: (member: ThemeMember) => ReactNode
  /**
   * Text pack; the Simplified Chinese default is used when omitted.
   * 文案；不传用简体中文默认。
   */
  labels?: ThemeCardLabels
  /** Extra class names. */
  className?: string
}

const clockText = (time: string | null | undefined) => {
  const minutes = parseClock(time ?? undefined)
  return minutes === null ? DASH : formatClock(minutes)
}

export function memberDetail(member: ThemeMember, describe = cnLabelsZh.themeCard.memberDetail!) {
  const opens = member.openCount
  return describe(
    parseClock(member.time) === null ? DASH : member.time!,
    parseClock(member.lastSeal) === null ? DASH : member.lastSeal!,
    opens != null && Number.isInteger(opens) && opens >= 0 ? String(opens) : DASH,
    formatCnAmount(member.sealAmount),
    member.reason?.trim() || DASH,
  )
}

/** 题材卡里的数：涨停家数（不给就数成员）与最高板（不给就取成员里最高的，两板以下返回 null 不画胶囊）。纯函数。 */
export function themeCardFigures(theme: ThemeCardData): { count: number | null; highest: number | null } {
  const count = theme.limitUpCount === undefined ? theme.members.length : theme.limitUpCount
  const boards = theme.members.map((member) => normalizeStreak(member.streak).boards ?? 0)
  const raw = theme.highestBoard === undefined ? Math.max(0, ...boards) : theme.highestBoard
  return { count, highest: raw !== null && raw >= 2 ? raw : null }
}

/** 成交额条画多长（百分数，0 到 100）：没有成交额是 0；没给占比画满；占比收在 0 到 1 之间。纯函数。 */
export function amountBarPercent(amount: number | null | undefined, share: number | undefined): number {
  if (amount === null || amount === undefined || !Number.isFinite(amount) || amount <= 0) return 0
  if (share === undefined || !Number.isFinite(share)) return 100
  return Math.round(Math.min(1, Math.max(0, share)) * 1000) / 10
}

export function ThemeCard({
  theme,
  index,
  selected = false,
  onSelect,
  amountShare,
  onOpen,
  onSelectMember,
  memberMark,
  labels = cnLabelsZh.themeCard,
  className,
}: ThemeCardProps) {
  const { count, highest } = themeCardFigures(theme)
  const catalyst = theme.catalyst && theme.catalyst.text.trim() !== '' ? theme.catalyst : null
  const hasSpark = theme.members.some((member) => member.spark !== undefined)
  const roving = useRovingRows(theme.members.map((member) => member.code))
  const title = (
    <>
      {index !== undefined && <span className="k-theme-index">{String(index).padStart(2, '0')}</span>}
      <h3 className="k-theme-name">{theme.name}</h3>
    </>
  )
  return (
    <section
      className={cn('k-theme-card', className)}
      data-slot="theme-card"
      data-key={theme.key}
      data-selected={selected ? '' : undefined}
      aria-label={labels.card(theme.name)}
    >
      <header className="k-theme-head">
        {onSelect ? (
          <button
            type="button"
            className="k-theme-pick k-press-flat"
            data-slot="theme-pick"
            aria-pressed={selected}
            title={labels.pick(theme.name)}
            onClick={() => onSelect(theme.key)}
          >
            {title}
          </button>
        ) : (
          title
        )}
        <span className="k-cn-chip" data-tone="up" data-slot="theme-count">
          {count === null ? DASH : labels.limitUpCount(count)}
        </span>
        {highest !== null && (
          <span className="k-cn-chip" data-tone="up" data-slot="theme-board">
            {labels.highestBoard(highest)}
          </span>
        )}
      </header>
      {(theme.firstBoardCount !== undefined || theme.brokenCount !== undefined) && (
        <div className="k-theme-counts" data-slot="theme-counts">
          {theme.firstBoardCount !== undefined && (
            <span>
              {(labels.firstBoardCount ?? cnLabelsZh.themeCard.firstBoardCount!)(theme.firstBoardCount ?? DASH)}
            </span>
          )}
          {theme.brokenCount !== undefined && (
            <span>{(labels.brokenCount ?? cnLabelsZh.themeCard.brokenCount!)(theme.brokenCount ?? DASH)}</span>
          )}
        </div>
      )}
      {theme.amount !== undefined && (
        <div className="k-theme-amount" data-slot="theme-amount">
          <span className="k-theme-amount-text">{labels.amount(formatCnAmount(theme.amount))}</span>
          <span className="k-theme-amount-track" aria-hidden="true">
            <span
              className="k-theme-amount-fill"
              style={{ inlineSize: `${amountBarPercent(theme.amount, amountShare)}%` }}
            />
          </span>
        </div>
      )}
      {catalyst === null ? (
        <p
          className="k-theme-catalyst"
          data-slot="theme-catalyst"
          data-unavailable="true"
          tabIndex={0}
          title={theme.catalystReason ?? labels.noCatalyst}
        >
          {DASH}
        </p>
      ) : (
        <div className="k-theme-catalyst-row" data-slot="theme-catalyst-row">
          <HoverCard openDelay={300}>
            <HoverCardTrigger asChild>
              <p className="k-theme-catalyst" data-slot="theme-catalyst" tabIndex={0}>
                {catalyst.text}
                {catalyst.source && !catalyst.href && (
                  <span className="sr-only">{` ${labels.catalystSource(catalyst.source)}`}</span>
                )}
              </p>
            </HoverCardTrigger>
            <HoverCardContent align="start" className="k-theme-catalyst-card" data-slot="theme-catalyst-card">
              <p className="k-theme-catalyst-full">{catalyst.text}</p>
              {(catalyst.source || catalyst.time) && (
                <p className="k-theme-catalyst-source">
                  {catalyst.source &&
                    (catalyst.href ? (
                      <a href={catalyst.href} target="_blank" rel="noreferrer noopener" className="k-press-flat">
                        {labels.catalystSource(catalyst.source)}
                      </a>
                    ) : (
                      <span>{labels.catalystSource(catalyst.source)}</span>
                    ))}
                  {catalyst.time && <time>{catalyst.time}</time>}
                </p>
              )}
            </HoverCardContent>
          </HoverCard>
          {catalyst.source && catalyst.href && (
            <a
              className="k-theme-catalyst-link k-press-flat"
              data-slot="theme-catalyst-link"
              href={catalyst.href}
              target="_blank"
              rel="noreferrer noopener"
            >
              {labels.catalystSource(catalyst.source)}
            </a>
          )}
        </div>
      )}
      {theme.members.length === 0 ? (
        <p className="k-theme-empty">{labels.noMembers}</p>
      ) : (
        <ul
          className="k-theme-members"
          data-spark={hasSpark ? '' : undefined}
          onKeyDown={onSelectMember ? undefined : roving.onKeyDown}
        >
          {theme.members.map((member) => {
            const detail = `${theme.name} · ${member.code}\n${memberDetail(member, labels.memberDetail)}`
            const body = (
              <>
                <span className="k-theme-time">{clockText(member.time)}</span>
                <span className="k-theme-member-name">
                  {memberMark?.(member)}
                  {member.name}
                </span>
                {hasSpark && (
                  <Sparkline
                    values={member.spark ?? []}
                    label={labels.memberSpark(member.name)}
                    variant="line"
                    className="k-theme-spark"
                    emptyClassName="k-theme-spark"
                  />
                )}
                <StreakBadge streak={member.streak} />
              </>
            )
            return (
              <li key={member.code} data-slot="theme-member" data-code={member.code}>
                <HoverCard openDelay={300}>
                  <HoverCardTrigger asChild>
                    {onSelectMember ? (
                      <button
                        type="button"
                        className="k-theme-row k-press-flat"
                        aria-description={detail}
                        onClick={() => onSelectMember(member, theme)}
                      >
                        {body}
                      </button>
                    ) : (
                      <div
                        className="k-theme-row"
                        role="group"
                        {...roving.rowProps(member.code)}
                        aria-label={`${member.name} · ${clockText(member.time)}`}
                        aria-description={detail}
                      >
                        {body}
                      </div>
                    )}
                  </HoverCardTrigger>
                  <HoverCardContent align="start" className="k-theme-detail" data-slot="theme-member-detail">
                    <strong>{member.name}</strong>
                    {'\n'}
                    {detail}
                  </HoverCardContent>
                </HoverCard>
              </li>
            )
          })}
        </ul>
      )}
      <footer className="k-theme-foot">
        {(() => {
          const text = count === null ? DASH : labels.viewAll(count)
          return onOpen ? (
            <button
              type="button"
              className="k-theme-open k-press-flat"
              data-slot="theme-open"
              onClick={() => onOpen(theme.key)}
            >
              <span>{text}</span>
              <span aria-hidden="true">↗</span>
            </button>
          ) : (
            <span className="k-theme-open" data-slot="theme-open">
              {text}
            </span>
          )
        })()}
      </footer>
    </section>
  )
}

export type ThemeCardsProps = {
  /**
   * The themes in display order; the caller sorts (by limit-up count, time, boards or change).
   * 题材，按显示次序；排序由调用方排（涨停家数、时间、连板、涨幅）。
   */
  themes: readonly ThemeCardData[]
  /**
   * Key of the picked theme; that card is outlined. Null or omitted picks none.
   * 选中的题材 key：那张卡描边；null 或不给就是都没选。
   */
  selectedKey?: string | null
  /**
   * Called with the theme key when a card head is picked; with it every card head is a button.
   * 点卡头的回调（题材 key）；给了每张卡的卡头都是按钮。
   */
  onSelect?: (key: string) => void
  /**
   * Called by each card's footer button with the theme key.
   * 每张卡卡脚按钮的回调（题材 key）。
   */
  onOpen?: (key: string) => void
  /**
   * Called when a member row is picked.
   * 点成员行的回调。
   */
  onSelectMember?: (member: ThemeMember, theme: ThemeCardData) => void
  /** Decorative mark before a member's name, for example the company logo. Return null for none. */
  memberMark?: (member: ThemeMember) => ReactNode
  /**
   * Text pack shared by the cards; the Simplified Chinese default is used when omitted.
   * 每张卡共用的文案；不传用简体中文默认。
   */
  labels?: ThemeCardLabels
  /** Extra class names. */
  className?: string
}

/** 多张题材卡横排：一行排不下就横向滚动，卡宽不加固定值（最窄 220px，有空就均分）。 */
export function ThemeCards({
  themes,
  selectedKey,
  onSelect,
  onOpen,
  onSelectMember,
  memberMark,
  labels = cnLabelsZh.themeCard,
  className,
}: ThemeCardsProps) {
  // 成交额条按这一排里最大的那张定满格。
  const largest = Math.max(0, ...themes.map((theme) => (typeof theme.amount === 'number' ? theme.amount : 0)))
  return (
    <div className={cn('k-theme-cards', className)} data-slot="theme-cards" role="list" aria-label={labels.row}>
      {themes.map((theme, position) => (
        <div role="listitem" key={theme.key} className="k-theme-cell">
          <ThemeCard
            theme={theme}
            index={position + 1}
            selected={selectedKey !== null && selectedKey !== undefined && selectedKey === theme.key}
            onSelect={onSelect}
            amountShare={largest > 0 && typeof theme.amount === 'number' ? theme.amount / largest : undefined}
            onOpen={onOpen}
            onSelectMember={onSelectMember}
            memberMark={memberMark}
            labels={labels}
          />
        </div>
      ))}
    </div>
  )
}
