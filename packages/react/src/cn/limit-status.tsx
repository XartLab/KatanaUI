// SPDX-License-Identifier: MIT
import { cn } from '../lib/cn.ts'
import { formatCnAmount } from './format.ts'
import { cnLabelsZh, type LimitStatusLabels } from './labels.ts'
import { unsignedZero } from './value.ts'
import { limitStatusName, limitStatusTone, normalizeLimitStatus, type LimitStatusValue } from './badge-model.ts'

// 涨停状态胶囊（#110）：封板 / 炸板 / 回封 / 跌停 / 一字 / 竞价涨停，可带封单额。色调：涨停一族涨色（跟 data-updown）、炸板警示、跌停跌色；
// 状态不只靠颜色，字就是状态名。取不到写「—」，reason 放悬停。

export type LimitStatusProps = {
  /**
   * The status key, or an object with the seal amount (yuan) and a reason; null status means unavailable.
   * 状态由调用方给，limitDown 可给连续跌停天数 days，priedOpen 为翘板，stopped 为止跌。status 为 null 是取不到。
   */
  status: LimitStatusValue | null | undefined
  /**
   * Text pack; the Simplified Chinese default is used when omitted.
   * 文案；不传用简体中文默认。
   */
  labels?: LimitStatusLabels
  /** Extra class names. */
  className?: string
}

export function LimitStatus({ status, labels = cnLabelsZh.limitStatus, className }: LimitStatusProps) {
  const value = normalizeLimitStatus(status)
  if (value.status === null) {
    return (
      <span
        className={cn('k-cn-chip k-cn-limit', className)}
        data-slot="limit-status"
        data-unavailable="true"
        title={value.reason ?? labels.unavailable}
      >
        —
      </span>
    )
  }
  // 舍入成 0 的封单额（浮点 0、-0）写 0，不写「-0.00」（#501）。
  const amount = value.sealAmount === null ? null : unsignedZero(formatCnAmount(value.sealAmount))
  return (
    <span
      className={cn('k-cn-chip k-cn-limit', className)}
      data-slot="limit-status"
      data-status={value.status}
      data-tone={limitStatusTone(value.status)}
      title={amount === null ? undefined : labels.sealAmount(amount)}
    >
      {limitStatusName(value.status, status, labels)}
      {amount !== null && <span className="k-cn-limit-amount">{amount}</span>}
    </span>
  )
}
