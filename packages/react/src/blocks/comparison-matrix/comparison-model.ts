// SPDX-License-Identifier: MIT
import type { ReactNode } from 'react'

export type ComparisonValue = number | string | boolean | null | undefined
export type ComparisonColumn = {
  id: string
  label: string
  /** Optional supporting line and header action. */
  hint?: ReactNode
  action?: ReactNode
  /** Initial selection when no explicit column is supplied. */
  featured?: boolean
}
export type ComparisonRow = {
  id: string
  label: string
  hint?: ReactNode
  /** Unformatted values keyed by column id. Missing values never become zero. */
  values: Readonly<Record<string, ComparisonValue>>
}
export type ComparisonGroup = {
  id: string
  label: string
  rows: readonly ComparisonRow[]
  defaultOpen?: boolean
}

export const comparisonValue = (row: ComparisonRow, id: string) => {
  const value = Object.hasOwn(row.values, id) ? row.values[id] : null
  return typeof value === 'number' && !Number.isFinite(value) ? null : (value ?? null)
}

// 始终比较全部列的原始值。窄屏只渲染一列，或两项四舍五入后碰巧相同，都不影响结果。
export function rowDiffers(row: ComparisonRow, columns: readonly ComparisonColumn[]) {
  if (columns.length < 2) return false
  const first = comparisonValue(row, columns[0].id)
  return columns.some((column) => comparisonValue(row, column.id) !== first)
}

export function comparisonColumn(columns: readonly ComparisonColumn[], preferred?: string) {
  return columns.find((column) => column.id === preferred) ?? columns.find((column) => column.featured) ?? columns[0]
}
