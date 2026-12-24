// SPDX-License-Identifier: MIT
// 改自 Arc user-menu（https://github.com/kuratlielia/uiarc ，registry/components/user-menu，提交 f2e04c3，MIT，Copyright (c) 2026 Elia Kuratli）。
// 结构与键位照 Arc：身份头、几个去处、行内分段（主题、在线状态）算一个停靠点、退出登录可等 Promise。
// 菜单、头像、按钮用我们自己的件（DropdownMenu、Avatar、Button）。
import { ChevronDownIcon, LoaderCircleIcon, LogOutIcon, UserIcon } from 'lucide-react'
import { DropdownMenu as MenuPrimitive } from 'radix-ui'
import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from 'react'
import { Avatar, type AvatarSize, type AvatarStatusValue } from '../primitives/avatar.tsx'
import { Button } from '../primitives/button.tsx'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuRadioGroup,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from '../primitives/dropdown-menu.tsx'
import { MenuItemIcon, MenuItemLabel } from '../primitives/menu-parts.tsx'

export type UserMenuUser = {
  /** Display name; its first character stands in for a missing photo. */
  name: string
  /** Second line: an email, an account number, a broker. */
  detail?: string
  /** Small tag after the name, such as a plan or "paper". */
  badge?: string
  /** Photo URL. */
  avatarSrc?: string
  /** Presence dot on the photo; say it in labels.trigger too. */
  status?: AvatarStatusValue
}

export type UserMenuItem = {
  /** Stable key. */
  id: string
  /** Text of the row. */
  label: string
  /** Icon before the text. */
  icon?: ReactNode
  /** Shortcut hint at the end of the row; the package does not bind it. */
  shortcut?: string
  /** Called when the row is chosen; the menu closes. */
  onSelect: () => void
}

/** An inline switch in the menu (theme, presence): choosing keeps the menu open. */
export type UserMenuSwitch = {
  /** Stable key. */
  id: string
  /** Name of the switch, written on the left. */
  label: string
  /** Icon before the name. */
  icon?: ReactNode
  /** The chosen option. */
  value: string
  /** Two to four options, each drawn as its icon; label is its accessible name and tooltip. */
  options: readonly { value: string; label: string; icon: ReactNode }[]
  /** Called with the newly chosen value. */
  onValueChange: (value: string) => void
}

export type UserMenuSignOut = {
  /** Text of the row. */
  label: string
  /** Text while the returned promise is running. */
  pendingLabel?: string
  /** Shortcut hint. */
  shortcut?: string
  /** Return a promise to keep the menu open with progress until it settles; report a failure yourself. */
  onSelect: () => void | Promise<unknown>
}

export type UserMenuProps = {
  /** Who is signed in. */
  user: UserMenuUser
  /** Account destinations; keep it to three or four. */
  items?: readonly UserMenuItem[]
  /** Inline switches, such as theme and presence. */
  switches?: readonly UserMenuSwitch[]
  /** The sign-out row; leave it out to hide the row. */
  signOut?: UserMenuSignOut
  /** Accessible names: trigger (include the name and the presence) and menu. */
  labels: { trigger: string; menu: string }
  /** avatar (default) shows only the photo; name adds the name and a chevron. */
  variant?: 'avatar' | 'name'
  /** Whether the menu is open (controlled). */
  open?: boolean
  /** Called when the menu opens or closes. */
  onOpenChange?: (open: boolean) => void
}

function Portrait({ user, size }: { user: UserMenuUser; size: AvatarSize }) {
  return (
    <span className="k-usermenu-face" aria-hidden="true">
      <Avatar
        size={size}
        src={user.avatarSrc}
        alt=""
        fallback={Array.from(user.name.trim())[0] ?? <UserIcon size={14} />}
        status={user.status}
        statusLabel=""
      />
    </span>
  )
}

/** 停靠点：普通行各一个；一组分段只算一个，落在选中的那格。 */
function stopsOf(menu: HTMLElement): HTMLElement[] {
  return [...menu.querySelectorAll<HTMLElement>('[role^="menuitem"]:not([data-disabled])')].filter((el) => {
    const group = el.closest('[data-user-switch]')
    if (!group) return true
    return el === (group.querySelector('[aria-checked="true"]') ?? group.querySelector('[role="menuitemradio"]'))
  })
}

function onMenuKeys(event: KeyboardEvent<HTMLDivElement>) {
  const at = document.activeElement
  const group = at?.closest('[data-user-switch]')
  let next: HTMLElement | undefined
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    if (!group) return
    const cells = [...group.querySelectorAll<HTMLElement>('[role="menuitemradio"]')]
    next = cells.at((cells.indexOf(at as HTMLElement) + (event.key === 'ArrowRight' ? 1 : -1)) % cells.length)
    next?.click()
  } else {
    const stops = stopsOf(event.currentTarget)
    const index = stops.findIndex((el) => el === at || (group !== null && group !== undefined && group.contains(el)))
    if (event.key === 'ArrowDown') next = stops[(index + 1) % stops.length]
    else if (event.key === 'ArrowUp') next = stops.at(Math.max(index, 0) - 1)
    else if (event.key === 'Home') next = stops[0]
    else if (event.key === 'End') next = stops.at(-1)
    else return
  }
  event.preventDefault()
  event.stopPropagation()
  next?.focus({ preventScroll: false })
}

function Switch({ label, icon, value, options, onValueChange }: UserMenuSwitch) {
  const index = options.findIndex((option) => option.value === value)
  return (
    <div className="k-usermenu-switch">
      <MenuItemLabel aria-hidden="true">
        {icon ? <MenuItemIcon>{icon}</MenuItemIcon> : null}
        <span className="k-usermenu-text">{label}</span>
      </MenuItemLabel>
      <DropdownMenuRadioGroup
        data-user-switch=""
        className="k-usermenu-cells"
        aria-label={label}
        value={value}
        onValueChange={(next) => {
          if (next !== value) onValueChange(next)
        }}
      >
        {index < 0 ? null : (
          <span className="k-usermenu-thumb" aria-hidden="true" style={{ '--k-in-um-index': index } as CSSProperties} />
        )}
        {options.map((option) => (
          <MenuPrimitive.RadioItem
            key={option.value}
            value={option.value}
            textValue={option.label}
            aria-label={option.label}
            title={option.label}
            className="k-usermenu-cell"
            onSelect={(event) => event.preventDefault()}
          >
            <span className="contents" aria-hidden="true">
              {option.icon}
            </span>
          </MenuPrimitive.RadioItem>
        ))}
      </DropdownMenuRadioGroup>
    </div>
  )
}

/** The account menu behind a photo in the top bar: identity, destinations, inline switches, sign out. */
export function UserMenu({
  user,
  items = [],
  switches = [],
  signOut,
  labels,
  variant = 'avatar',
  open: openProp,
  onOpenChange,
}: UserMenuProps) {
  const [inner, setInner] = useState(false)
  const [leaving, setLeaving] = useState(false)
  const running = useRef(false)
  const fromEnd = useRef(false)
  const menuRef = useRef<HTMLDivElement>(null)
  const open = openProp ?? inner
  const setOpen = (next: boolean) => {
    setInner(next)
    onOpenChange?.(next)
  }

  useEffect(() => {
    if (!open || !fromEnd.current) return
    fromEnd.current = false
    const frame = requestAnimationFrame(() => {
      if (menuRef.current) stopsOf(menuRef.current).at(-1)?.focus()
    })
    return () => cancelAnimationFrame(frame)
  }, [open])

  const leave = (event: Event) => {
    if (running.current) {
      event.preventDefault()
      return
    }
    const result = signOut?.onSelect()
    if (!(result instanceof Promise)) return
    event.preventDefault()
    running.current = true
    setLeaving(true)
    const done = () => {
      running.current = false
      setLeaving(false)
      setOpen(false)
    }
    result.then(done, done)
  }

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          aria-label={labels.trigger}
          className="k-usermenu-trigger"
          data-variant={variant}
          onKeyDown={(event) => {
            if (event.key !== 'ArrowUp') return
            event.preventDefault()
            fromEnd.current = true
            setOpen(true)
          }}
        >
          <Portrait user={user} size="sm" />
          {variant === 'name' ? (
            <>
              <span className="k-usermenu-name">{user.name}</span>
              <ChevronDownIcon aria-hidden="true" />
            </>
          ) : null}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        ref={menuRef}
        align="end"
        aria-label={labels.menu}
        className="k-usermenu"
        onKeyDownCapture={onMenuKeys}
      >
        <div className="k-usermenu-head">
          <Portrait user={user} size="md" />
          <div className="k-usermenu-id">
            <span className="k-usermenu-line">
              <strong title={user.name}>{user.name}</strong>
              {user.badge ? <span className="k-usermenu-badge">{user.badge}</span> : null}
            </span>
            {user.detail ? <small title={user.detail}>{user.detail}</small> : null}
          </div>
        </div>
        {items.length > 0 ? <DropdownMenuSeparator /> : null}
        {items.map((item) => (
          <DropdownMenuItem key={item.id} onSelect={item.onSelect}>
            <MenuItemLabel className="min-w-0">
              {item.icon ? <MenuItemIcon>{item.icon}</MenuItemIcon> : null}
              <span className="k-usermenu-text" title={item.label}>
                {item.label}
              </span>
            </MenuItemLabel>
            {item.shortcut ? <DropdownMenuShortcut>{item.shortcut}</DropdownMenuShortcut> : null}
          </DropdownMenuItem>
        ))}
        {switches.length > 0 ? <DropdownMenuSeparator /> : null}
        {switches.map((entry) => (
          <Switch key={entry.id} {...entry} />
        ))}
        {signOut ? (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem aria-busy={leaving || undefined} onSelect={leave}>
              <MenuItemLabel className="min-w-0">
                <MenuItemIcon>
                  {leaving ? <LoaderCircleIcon className="k-usermenu-spin" /> : <LogOutIcon />}
                </MenuItemIcon>
                <span className="k-usermenu-text">
                  {leaving ? (signOut.pendingLabel ?? signOut.label) : signOut.label}
                </span>
              </MenuItemLabel>
              {signOut.shortcut ? <DropdownMenuShortcut>{signOut.shortcut}</DropdownMenuShortcut> : null}
            </DropdownMenuItem>
          </>
        ) : null}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
