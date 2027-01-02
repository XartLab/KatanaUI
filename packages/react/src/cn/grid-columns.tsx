// SPDX-License-Identifier: MIT
import type { GridColumn } from '../blocks/data-grid/columns.ts'
import { auctionSteps, auctionSummary, type AuctionPoint } from './auction-model.ts'
import { AuctionStepSpark } from './auction-step.tsx'
import {
  LIMIT_STATUS_ORDER,
  boardSortKey,
  boardText,
  limitStatusText,
  normalizeLimitStatus,
  normalizeStreak,
  streakSortKey,
  streakText,
  toBoardKind,
  type BoardInput,
  type LimitStatusValue,
  type StreakValue,
} from './badge-model.ts'
import { BoardMark } from './board-mark.tsx'
import { cnLabelsZh, type BoardMarkLabels, type LimitStatusLabels, type StreakLabels } from './labels.ts'
import { LimitStatus } from './limit-status.tsx'
import { StreakBadge } from './streak-badge.tsx'
import { DASH } from './value.ts'

// A 股列定义（阶段 2 从 DataGrid 迁回 cn，保持 blocks 市场中立）：返回纯 custom GridColumn，零全局副作用、可按需 tree-shake。

type BaseColumn<Row> = Omit<GridColumn<Row>, 'type' | 'value' | 'format' | 'cell'>

/** Auction points array or object with optional previous close price. */
export type AuctionStepInput =
  | readonly AuctionPoint[]
  | { points: readonly AuctionPoint[]; prevClose?: number | null }
  | null
  | undefined

export type StreakColumnOptions<Row> = BaseColumn<Row> & {
  /** Reads the board count or streak details for a row. */
  value: (row: Row) => number | StreakValue | null | undefined
  /** Display form: board count or promotion notation. */
  form?: 'boards' | 'promotion'
  /** Text pack; defaults to Simplified Chinese. */
  labels?: StreakLabels
}

export type LimitStatusColumnOptions<Row> = BaseColumn<Row> & {
  /** Reads the limit-up or limit-down status for a row. */
  value: (row: Row) => LimitStatusValue | null | undefined
  /** Text pack; defaults to Simplified Chinese. */
  labels?: LimitStatusLabels
}

export type BoardColumnOptions<Row> = BaseColumn<Row> & {
  /** Reads the board kind, 6-digit stock code, or code/name pair for a row. */
  value: (row: Row) => BoardInput
  /** Writes the price-limit width, board name, or both. */
  display?: 'cm' | 'name' | 'both'
  /** Text pack; defaults to Simplified Chinese. */
  labels?: BoardMarkLabels
}

export type AuctionStepColumnOptions<Row> = BaseColumn<Row> & {
  /** Reads the call-auction points or points with previous close for a row. */
  value: (row: Row) => AuctionStepInput
  /** Decimal digits for the copied/exported latest price; defaults to 2. */
  digits?: number
}

const readAuction = (input: AuctionStepInput) =>
  Array.isArray(input)
    ? { points: input, prevClose: null }
    : {
        points: (input as { points?: readonly AuctionPoint[] } | null | undefined)?.points ?? [],
        prevClose: (input as { prevClose?: number | null } | null | undefined)?.prevClose ?? null,
      }

/** Builds a DataGrid column rendered with StreakBadge and sorted by streak count. */
export function streakColumn<Row>({
  value,
  form,
  labels = cnLabelsZh.streak,
  ...rest
}: StreakColumnOptions<Row>): GridColumn<Row> {
  return {
    ...rest,
    type: 'custom',
    text: rest.text ?? ((row) => streakText(normalizeStreak(value(row)), labels, form)),
    sort: rest.sort ?? ((row) => streakSortKey(normalizeStreak(value(row)))),
    cell: (row) => <StreakBadge streak={value(row)} form={form} labels={labels} />,
  }
}

/** Builds a DataGrid column rendered with LimitStatus and sorted by status order. */
export function limitStatusColumn<Row>({
  value,
  labels = cnLabelsZh.limitStatus,
  ...rest
}: LimitStatusColumnOptions<Row>): GridColumn<Row> {
  return {
    ...rest,
    type: 'custom',
    text: rest.text ?? ((row) => limitStatusText(value(row), labels)),
    sort:
      rest.sort ??
      ((row) => {
        const { status } = normalizeLimitStatus(value(row))
        return status === null ? undefined : LIMIT_STATUS_ORDER.indexOf(status)
      }),
    cell: (row) => <LimitStatus status={value(row)} labels={labels} />,
  }
}

/** Builds a DataGrid column rendered with BoardMark and sorted by price-limit width. */
export function boardColumn<Row>({
  value,
  display = 'cm',
  labels = cnLabelsZh.board,
  ...rest
}: BoardColumnOptions<Row>): GridColumn<Row> {
  return {
    ...rest,
    type: 'custom',
    text: rest.text ?? ((row) => boardText(toBoardKind(value(row)), labels, display)),
    sort: rest.sort ?? ((row) => boardSortKey(toBoardKind(value(row)))),
    cell: (row) => <BoardMark kind={toBoardKind(value(row))} display={display} labels={labels} />,
  }
}

/** Builds a DataGrid column rendered with AuctionStepSpark and sorted by auction change or latest price. */
export function auctionStepColumn<Row>({ value, digits = 2, ...rest }: AuctionStepColumnOptions<Row>): GridColumn<Row> {
  return {
    ...rest,
    type: 'custom',
    text:
      rest.text ??
      ((row) => {
        const { points, prevClose } = readAuction(value(row))
        const { last } = auctionSummary(auctionSteps(points), prevClose)
        return last === null ? DASH : last.toFixed(digits)
      }),
    sort:
      rest.sort ??
      ((row) => {
        const { points, prevClose } = readAuction(value(row))
        const summary = auctionSummary(auctionSteps(points), prevClose)
        return summary.change ?? summary.last ?? undefined
      }),
    cell: (row) => {
      const { points, prevClose } = readAuction(value(row))
      return <AuctionStepSpark points={points} prevClose={prevClose} />
    },
  }
}
