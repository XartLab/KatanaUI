// SPDX-License-Identifier: MIT
// 来自 KATANAview 1083262 的 src/ui/InlineConfirm.tsx，同一作者（#485，照 #316 的先例以 MIT 收进本包）。
// 收进来时改了：加可选的 open，展开收起走全库那一套测量高度（Collapsible，theme/motion.css「折叠」），键盘打开的直接到位；
// 关上（open 变 false 或卸载）时焦点还给打开前拿着它的元素；读屏名经 aria-labelledby 取标题（原件 title 不是字符串时退成按钮字），
// 影响与末句经 aria-describedby 读；颜色读 characteristics（原件读 --signal-red / --signal-amber）。
import { useId, useLayoutEffect, useRef, type KeyboardEvent, type ReactNode } from 'react'
import { cn } from '../lib/cn.ts'
import { clockFrame } from '../lib/motion-driver/timers.ts'
import { keyboardInstant } from '../lib/continuity.ts'
import { isImeKey } from '../lib/ime.ts'
import { Button } from '../primitives/button.tsx'
import { Collapsible, CollapsibleContent } from '../primitives/collapsible.tsx'

const HOST = '[data-inline-confirm]'
const instant = keyboardInstant(HOST)

export type InlineConfirmProps = {
  /** What the block says: `title` is one sentence naming what will happen (also the accessible name of the block), `items` what it affects, one per line, `note` a closing sentence, usually whether it can be undone. */
  content: { title: ReactNode; items: readonly ReactNode[]; note?: ReactNode }
  /** Text of the two buttons: `confirmLabel` the destructive action, `cancelLabel` the one that takes focus when the block opens. */
  labels: { confirmLabel: string; cancelLabel: string }
  /** Called when the confirm button is pressed. */
  onConfirm: () => void
  /** Called when the cancel button is pressed or Escape is pressed inside the block. */
  onCancel: () => void
  /**
   * Whether the block is shown (default true). Keep the component mounted and toggle this to get the measured
   * height expand and collapse; mounting it already open shows it without animation.
   */
  open?: boolean
  /**
   * Move focus to Cancel when the block opens, and give it back when it closes (default true).
   * Turn off only for a block shown open without a user action, such as a documentation page.
   */
  focusOnOpen?: boolean
  /** Extra class on the block. */
  className?: string
}

/**
 * An in-place second confirmation: instead of a dialog, a block expands under the button with a title,
 * the affected items one per line and a closing note, then Cancel and Confirm. Focus lands on Cancel so a stray
 * Enter does nothing; Escape cancels; when it closes, focus goes back to where it was before it opened.
 * 就地的二次确认：不开对话框，在按钮下面展开一块，标题、逐条影响、末尾一句，最后「取消」「确认」。展开时焦点落在取消上，Esc 等于取消，关上后焦点还回打开前的地方。
 */
function InlineConfirm({
  content: { title, items, note },
  labels: { confirmLabel, cancelLabel },
  onConfirm,
  onCancel,
  open = true,
  focusOnOpen = true,
  className,
}: InlineConfirmProps) {
  const id = useId()
  const rootRef = useRef<HTMLDivElement>(null)
  const cancelRef = useRef<HTMLButtonElement>(null)
  const describedBy = [items.length > 0 ? `${id}-items` : null, note ? `${id}-note` : null].filter(Boolean).join(' ')

  // 打开：记下当时的焦点，焦点移到「取消」；键盘把焦点带到触发处的（:focus-visible）直接到位，不播展开。
  // 关上（open 变 false，或整件卸载）：焦点还在块里、或已经掉到 body（按钮随块一起没了）时，还给打开前那个元素；调用方已经把焦点挪去别处的不抢。
  useLayoutEffect(() => {
    if (!open || !focusOnOpen) return
    const before = document.activeElement
    const returnTo = before instanceof HTMLElement && before !== document.body ? before : null
    const root = rootRef.current
    if (root) {
      if (returnTo?.matches(':focus-visible')) root.setAttribute('data-instant', '')
      else root.removeAttribute('data-instant')
    }
    cancelRef.current?.focus()
    return () => {
      // 收起时 UI SDK 会把面板里原来的焦点 blur 掉（实测：同步还过去的焦点紧跟着掉回 body），所以同步还一次、下一帧再核一次。
      const lost = () => {
        const active = document.activeElement
        return active === null || active === document.body || (root?.contains(active) ?? false)
      }
      const give = () => {
        if (returnTo?.isConnected && lost()) returnTo.focus()
      }
      give()
      clockFrame(give)
    }
  }, [open, focusOnOpen])

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'Escape' || isImeKey(event)) return
    // 只收自己的 Esc：外层的浮层、面板不要跟着关。
    event.preventDefault()
    event.stopPropagation()
    rootRef.current?.setAttribute('data-instant', '')
    onCancel()
  }

  return (
    <Collapsible
      ref={rootRef}
      open={open}
      slot="inline-confirm"
      data-inline-confirm=""
      onKeyDownCapture={instant.onKeyDown}
      onPointerDownCapture={instant.onPointerDown}
    >
      <CollapsibleContent bare>
        {/* 外框不位移（只淡入）：UI SDK 在展开第一帧量面板高度，直接子元素若带着上移 4px 的入场位移，量出来少 4px，
            过渡停在矮 4px 处、换成 auto 时再跳一下。4px 下落挪到里面那层（theme/inline-confirm.css）。 */}
        <div className="k-inline-confirm-frame">
          <div
            role="alertdialog"
            aria-labelledby={`${id}-title`}
            aria-describedby={describedBy || undefined}
            className={cn('k-inline-confirm', className)}
            onKeyDown={onKeyDown}
          >
            <p id={`${id}-title`} className="k-inline-confirm-title">
              {title}
            </p>
            {items.length > 0 ? (
              <ul id={`${id}-items`} className="k-inline-confirm-items">
                {items.map((item, index) => (
                  // 影响条目没有稳定的 id，次序就是身份（调用方整组换掉时整组重画）。
                  <li key={index}>{item}</li>
                ))}
              </ul>
            ) : null}
            {note ? (
              <p id={`${id}-note`} className="k-inline-confirm-note">
                {note}
              </p>
            ) : null}
            <div className="k-inline-confirm-actions">
              <Button size="sm" ref={cancelRef} onClick={onCancel}>
                {cancelLabel}
              </Button>
              <Button size="sm" variant="danger" onClick={onConfirm}>
                {confirmLabel}
              </Button>
            </div>
          </div>
        </div>
      </CollapsibleContent>
    </Collapsible>
  )
}

export { InlineConfirm }
