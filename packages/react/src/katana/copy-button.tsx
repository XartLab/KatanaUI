// SPDX-License-Identifier: MIT
// 改自 Arc copy-button（https://github.com/kuratlielia/uiarc ，registry/components/copy-button，提交 f2e04c3，MIT，Copyright (c) 2026 Elia Kuratli）。
// 外壳是我们的 Button，写剪贴板用 copyText；图标的画法取自 CodeBlock 原来的复制钮，两处现在共用。
import { AnimatePresence, motion } from 'motion/react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { copyText, type CopyResult } from '../lib/copy-image.ts'
import { snappy } from '../lib/motion.ts'
import { Button } from '../primitives/button.tsx'

const RESET_MS = 1800

export type CopyState = 'idle' | 'copied' | 'failed'

/** 复制后的状态，1.8 秒后回 idle；times 每次成功加一，连着复制时勾重画。ignoreFailure：没写进去时状态不变。 */
export function useCopyState({ ignoreFailure = false }: { ignoreFailure?: boolean } = {}) {
  const [now, setNow] = useState<{ state: CopyState; times: number }>({ state: 'idle', times: 0 })
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const mounted = useRef(true)
  useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
      clearTimeout(timer.current)
    }
  }, [])
  const copy = useCallback(
    async (text: string): Promise<CopyResult> => {
      const result = await copyText(text)
      if (!mounted.current || (ignoreFailure && result.status !== 'copied')) return result
      clearTimeout(timer.current)
      setNow((prev) => ({ state: result.status === 'copied' ? 'copied' : 'failed', times: prev.times + 1 }))
      timer.current = setTimeout(() => setNow((prev) => ({ ...prev, state: 'idle' })), RESET_MS)
      return result
    },
    [ignoreFailure],
  )
  return { ...now, copy }
}

export function CopyGlyph({ state, times }: { state: CopyState; times: number }) {
  return (
    <AnimatePresence initial={false} mode="popLayout">
      <motion.span
        key={state === 'idle' ? 'copy' : `${state}-${times}`}
        className="grid place-items-center"
        initial={{ scale: 0.5, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.5, opacity: 0 }}
        transition={snappy}
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          className="size-[15px]"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {state === 'copied' ? (
            <motion.path
              d="M5 12.5 10 17.5 19 7"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={snappy}
            />
          ) : state === 'failed' ? (
            <>
              <circle cx={12} cy={12} r={9} />
              <path d="M12 7.5v5M12 16.2h.01" />
            </>
          ) : (
            <>
              <rect x={9} y={9} width={11} height={11} rx={2} />
              <path d="M5 15V6a2 2 0 0 1 2-2h8" />
            </>
          )}
        </svg>
      </motion.span>
    </AnimatePresence>
  )
}

/** Texts of CopyButton (the package ships no text). */
export type CopyButtonLabels = {
  /** The button text, and its accessible name. */
  copy: string
  /** Shown and announced after a successful copy. */
  copied: string
  /** Shown and announced when the clipboard refused. */
  failed: string
}

export type CopyButtonProps = {
  /** The text written to the clipboard. */
  value: string
  /** Texts (required). */
  labels: CopyButtonLabels
  /** default is the bordered button, ghost has no surface, icon shows only the glyph. */
  variant?: 'default' | 'ghost' | 'icon'
  /** Height of the text variants: md 30px, sm 26px (default). */
  size?: 'sm' | 'md'
  /** Disables the button. */
  disabled?: boolean
  /** Called with the outcome of every copy; pass it on to useCopyFeedback to show a toast with the reason. */
  onResult?: (result: CopyResult) => void
  /** Extra class name on the button. */
  className?: string
}

/** Copies a text and says in place whether it worked, without changing size. */
export function CopyButton({
  value,
  labels,
  variant = 'default',
  size = 'sm',
  disabled,
  onResult,
  className,
}: CopyButtonProps) {
  const { state, times, copy } = useCopyState()
  const shown = labels[state === 'idle' ? 'copy' : state]
  const icon = variant === 'icon'
  return (
    <>
      <Button
        type="button"
        variant={variant}
        size={icon ? 'icon' : size}
        disabled={disabled}
        aria-label={labels.copy}
        title={icon ? shown : undefined}
        data-copy-state={state}
        className={className}
        onClick={async () => {
          const result = await copy(value)
          onResult?.(result)
        }}
      >
        <span className="k-copy-glyph" data-state={state} aria-hidden="true">
          <CopyGlyph state={state} times={times} />
        </span>
        {icon ? null : (
          <span className="k-copy-label" aria-hidden="true">
            {(['copy', 'copied', 'failed'] as const).map((key) => (
              <span key={key} data-shown={key === (state === 'idle' ? 'copy' : state) || undefined}>
                {labels[key]}
              </span>
            ))}
          </span>
        )}
      </Button>
      <span className="sr-only" role="status">
        {state === 'idle' ? '' : shown}
      </span>
    </>
  )
}
