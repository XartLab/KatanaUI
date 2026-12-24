// SPDX-License-Identifier: MIT
// 改自 Arc status-dot（https://github.com/kuratlielia/uiarc ，registry/components/status-dot，提交 f2e04c3，MIT，Copyright (c) 2026 Elia Kuratli）。
// 状态与形状的对应照 Arc；颜色读 --k-status-*，缺口改用遮罩（不依赖底色），改字用 reserve 占位、不做宽度动画，光圈默认关。
import { AnimatePresence, motion } from 'motion/react'
import type { ComponentProps } from 'react'
import { cn } from '../lib/cn.ts'
import { exit, hover } from '../lib/motion.ts'
import type { Severity } from '../lib/severity.ts'

export type StatusDotStatus = 'online' | 'busy' | 'away' | 'degraded' | 'offline'
/** dot is filled, ring hollow, bar carries a minus, moon is a crescent, diamond a turned square. */
export type StatusDotShape = 'dot' | 'ring' | 'bar' | 'moon' | 'diamond'
export type StatusDotMark = { tone: Severity | 'info'; shape: StatusDotShape }

export const STATUS_DOT_MARKS: Record<StatusDotStatus, StatusDotMark> = {
  online: { tone: 'ok', shape: 'dot' },
  busy: { tone: 'danger', shape: 'bar' },
  away: { tone: 'warn', shape: 'moon' },
  degraded: { tone: 'warn', shape: 'diamond' },
  offline: { tone: 'neutral', shape: 'ring' },
}

export type StatusDotProps = Omit<ComponentProps<'span'>, 'children'> & {
  /** Preset that sets the color and the shape together. */
  status: StatusDotStatus
  /** Text of the status (required; the package ships no text). */
  label: string
  /** text (default) writes the label beside the mark; mark draws only the mark and keeps the label for screen readers. */
  variant?: 'text' | 'mark'
  /** Mark size: sm 8px, md 10px (default), lg 12px. */
  size?: 'sm' | 'md' | 'lg'
  /** Color and shape for a status outside the presets; overrides the preset. */
  mark?: StatusDotMark
  /** Breathe a slow halo while the status is live; use it on one mark, not on every row. */
  live?: boolean
  /** Other labels this mark can show; the widest one holds the room so a change moves nothing beside it. */
  reserve?: readonly string[]
}

/** A status mark whose shape changes along with its color, with its label. */
export function StatusDot({
  status,
  label,
  variant = 'text',
  size = 'md',
  mark = STATUS_DOT_MARKS[status],
  live = false,
  reserve,
  className,
  ...props
}: StatusDotProps) {
  return (
    <span
      data-slot="status-dot"
      data-status={status}
      data-tone={mark.tone}
      data-shape={mark.shape}
      data-size={size}
      data-live={live || undefined}
      className={cn('k-sdot', className)}
      {...props}
    >
      <span className="k-sdot-mark" aria-hidden="true">
        <span className="k-sdot-halo" />
        <span className="k-sdot-shape" />
      </span>
      {variant === 'mark' ? (
        <span className="sr-only">{label}</span>
      ) : (
        <span className="k-sdot-label">
          {reserve?.map((text) => (
            <span key={text} className="k-sdot-room" data-text={text} aria-hidden="true" />
          ))}
          <AnimatePresence initial={false} mode="popLayout">
            <motion.span
              key={label}
              className="k-sdot-text"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, transition: hover }}
              exit={{ opacity: 0, transition: exit }}
            >
              {label}
            </motion.span>
          </AnimatePresence>
        </span>
      )}
    </span>
  )
}
