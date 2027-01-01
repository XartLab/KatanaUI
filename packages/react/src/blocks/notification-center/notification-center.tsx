// SPDX-License-Identifier: MIT
import { useState, type KeyboardEvent, type ReactNode } from 'react'
import { Button } from '../../primitives/button.tsx'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '../../primitives/collapsible.tsx'
import { ToggleGroup, ToggleGroupItem } from '../../primitives/toggle-group.tsx'

export type NotificationItem = { id: string; title: string; time: string; read: boolean; detail: ReactNode }
export type NotificationCenterProps = {
  /** Ordered groups with stable, globally unique notification IDs. */
  groups: readonly { id: string; label: string; items: readonly NotificationItem[] }[]
  /** Localized filter labels, actions and empty states. */
  labels: Record<'filter' | 'all' | 'unread' | 'readAll' | 'markRead' | 'markUnread' | 'empty' | 'caughtUp', string>
  /** Persist one or more explicit changes. Expanding never acknowledges a notification. */
  onReadChange: (ids: readonly string[], read: boolean) => void
}

const UNREAD_DOT_TRANSITION =
  'transform calc(var(--dur-hover) * var(--k-motion)) var(--ease-hover), opacity calc(var(--dur-hover) * var(--k-motion)) var(--ease-hover)'

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false
  return Boolean(target.closest('input, textarea, select, [contenteditable="true"], [contenteditable=""]'))
}

/** 只展示和标记已读，不改告警的确认、静音或处置状态。 */
export function NotificationCenter({ groups, labels, onReadChange }: NotificationCenterProps) {
  const [onlyUnread, setOnlyUnread] = useState(false)
  const unread = groups.flatMap((group) => group.items.filter((item) => !item.read).map((item) => item.id))
  const empty = groups.every((group) => !group.items.length)

  const onSectionKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (isEditableTarget(event.target)) return
    if (
      event.shiftKey &&
      !event.ctrlKey &&
      !event.metaKey &&
      !event.altKey &&
      (event.key === 'A' || event.key === 'a') &&
      unread.length > 0
    ) {
      event.preventDefault()
      onReadChange(unread, true)
    }
  }

  const onItemKeyDown = (event: KeyboardEvent<HTMLDivElement>, item: NotificationItem) => {
    if (isEditableTarget(event.target) || event.ctrlKey || event.metaKey || event.altKey) return
    if (!event.shiftKey && (event.key === 'm' || event.key === 'M')) {
      event.preventDefault()
      onReadChange([item.id], !item.read)
      return
    }
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp' && event.key !== 'Home' && event.key !== 'End') return
    const section = event.currentTarget.closest('[data-slot="notification-center"]')
    const trigger = event.currentTarget.querySelector<HTMLButtonElement>('[data-slot="collapsible-trigger"]')
    if (!section || !trigger) return
    const triggers = Array.from(
      section.querySelectorAll<HTMLButtonElement>('[data-slot="notification-item"] [data-slot="collapsible-trigger"]'),
    )
    const idx = triggers.indexOf(trigger)
    if (idx < 0 || triggers.length < 2) return
    event.preventDefault()
    let next = idx
    if (event.key === 'ArrowDown') next = (idx + 1) % triggers.length
    else if (event.key === 'ArrowUp') next = (idx - 1 + triggers.length) % triggers.length
    else if (event.key === 'Home') next = 0
    else if (event.key === 'End') next = triggers.length - 1
    triggers[next]?.focus()
  }

  return (
    <section
      data-slot="notification-center"
      onKeyDown={onSectionKeyDown}
      className="k-text-body flex min-w-0 flex-col gap-3 text-(color:--k-content-body-foreground)"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <ToggleGroup
          size="sm"
          aria-label={labels.filter}
          value={onlyUnread ? 'unread' : 'all'}
          onValueChange={(v) => {
            if (v) setOnlyUnread(v === 'unread')
          }}
        >
          <ToggleGroupItem value="all">{labels.all}</ToggleGroupItem>
          <ToggleGroupItem value="unread">
            {labels.unread} {unread.length}
          </ToggleGroupItem>
        </ToggleGroup>
        <Button size="sm" variant="ghost" disabled={!unread.length} onClick={() => onReadChange(unread, true)}>
          {labels.readAll}
        </Button>
      </div>
      {empty || (onlyUnread && !unread.length) ? (
        <p role="status" className="k-text-caption text-(color:--k-content-secondary-foreground)">
          {empty ? labels.empty : labels.caughtUp}
        </p>
      ) : null}
      {groups.map((group) => {
        const items = group.items.filter((i) => !onlyUnread || !i.read)
        if (!items.length) return null
        return (
          <section key={group.id} aria-label={group.label}>
            <h3 className="k-text-caption m-0 py-2 font-normal text-(color:--k-content-secondary-foreground)">
              {group.label} · {items.length}
            </h3>
            {items.map((item) => (
              <div
                key={item.id}
                data-slot="notification-item"
                className="flex items-start gap-2 border-t border-(color:--k-separable-tertiary-borderColor) py-1"
                data-read={item.read}
                onKeyDown={(event) => onItemKeyDown(event, item)}
              >
                <div className="min-w-0 flex-1">
                  <Collapsible>
                    <CollapsibleTrigger>
                      <span className="flex min-w-0 items-center gap-2">
                        <span
                          aria-hidden="true"
                          data-slot="notification-unread-dot"
                          className="size-1.5 shrink-0 rounded-full bg-current"
                          style={{
                            opacity: item.read ? 0 : 1,
                            transform: item.read ? 'scale(0)' : 'scale(1)',
                            transition: UNREAD_DOT_TRANSITION,
                          }}
                        />
                        <span
                          className={
                            item.read
                              ? 'truncate text-(color:--k-content-secondary-foreground)'
                              : 'truncate font-semibold'
                          }
                          title={item.title}
                        >
                          {item.title}
                        </span>
                      </span>
                    </CollapsibleTrigger>
                    <CollapsibleContent>
                      <div className="k-text-caption py-2 text-(color:--k-content-secondary-foreground) wrap-anywhere">
                        {item.detail}
                      </div>
                    </CollapsibleContent>
                  </Collapsible>
                </div>
                <span className="k-text-caption shrink-0 self-start py-1 text-(color:--k-content-secondary-foreground)">
                  {item.time}
                </span>
                <Button
                  size="sm"
                  variant="ghost"
                  aria-label={(item.read ? labels.markUnread : labels.markRead) + ' · ' + item.title}
                  onClick={() => onReadChange([item.id], !item.read)}
                >
                  {item.read ? labels.markUnread : labels.markRead}
                </Button>
              </div>
            ))}
          </section>
        )
      })}
    </section>
  )
}
