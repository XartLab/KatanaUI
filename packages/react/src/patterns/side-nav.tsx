// SPDX-License-Identifier: MIT
// 侧栏导航（2026-11-17，用户：「为什么我们的没法跟 Rare UI 左侧栏一样」）：照 rareui.com 组件站左栏的结构与手感（同日在用户 Chrome 里实测），实现原创。
// - 分组：小号大写组名，组内一列链接；没选中的字淡（ink-300），悬停变亮，当前项最亮。
// - 轨迹：每组左边一条 1px 虚线从组顶走到「当前项」的中线，再用一个 6px 半径的弯钩拐进那一项；悬停另一项时，同样的轨迹以淡色画到悬停项。
//   轨迹的位置（--k-trail-h）走 translate 的 200ms 过渡，切换当前项时会「滑」过去（不跟系统的减少动态效果，产品底线）。
// - 搜索：顶上一个过滤框，Mod+K（Mac 是 ⌘K，别处 Ctrl+K）聚焦；只按标题与关键词过滤，没有命中的组整组隐藏。
//   快捷键经 useHotkeys 登记在注册表里（#87 第 2 条）：只认这一个组合（Ctrl+Shift+K 不拦），快捷键总览里列得出来；
//   页上别的地方要用 Mod+K（命令面板）时，在更近的注册表或非 global 作用域里登记，就盖过它。
// 件不管路由：items 给 href，当前项由调用方传 current。
// variant="rail"（#376，「终末地左线终端」语法，design-pipeline arknights-endfield-ui-kit 的 NavRail）：没有轨迹；项可带代号 code（K-03），
//   当前项是 --accent 实色块，从容器左缘 0 出血到项右缘、右端 45° 尖角，字换压在强调色上的深色；非当前项无底。键盘、aria-current 与默认样子不变。皮肤在 ../theme/side-nav.css。

import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { useHotkeyRegistry, useHotkeys } from './hotkeys.tsx'
import { comboKeys, normalizeCombo } from './hotkeys-model.ts'

export type SideNavItem = {
  id: string
  label: ReactNode
  href: string
  /** 16px 图标（如 lucide 的图标）；同一组里有的有、有的没有时，没有的留出同宽的空位，字对齐。 */
  icon?: ReactNode
  keywords?: string
  title?: string
  /** Short code shown before the label, for example K-03; also matched by the search box. When some items in a group have one, the others keep an empty slot of the same width so labels line up. */
  code?: string
}
export type SideNavGroup = { id: string; title: string; icon?: ReactNode; items: readonly SideNavItem[] }

/** Texts of SideNav. */
export type SideNavLabels = {
  /** 搜索框的占位与读屏名；不给就不显示搜索框。 */
  search?: string
  /** 搜索没有结果时的文字。 */
  empty?: string
}

export type SideNavProps = {
  groups: readonly SideNavGroup[]
  /** 当前项的 id。 */
  current?: string
  /** 顶部（品牌、面包屑、收起按钮等）。 */
  header?: ReactNode
  /** 底部（版本、链接等）。 */
  footer?: ReactNode
  labels?: SideNavLabels
  /** @deprecated Use `labels.search`; kept for one version. */
  searchLabel?: string
  /** @deprecated Use `labels.empty`; kept for one version. */
  emptyLabel?: string
  /** Shortcut that focuses the search box, registered with useHotkeys (Mod is ⌘ on Mac, Ctrl elsewhere); null for none. Defaults to Mod+K. */
  searchHotkey?: string | null
  /** default: links with a dashed trail to the current item; rail: no trail, the current item is a solid accent block bled to the left edge with a 45° tip on the right. Defaults to default. */
  variant?: 'default' | 'rail'
  'aria-label'?: string
}

type Trail = { height: number } | null

/** 轨迹：虚线从组顶到目标项中线上方 6px，弯钩补完最后 6px 并拐进去。位置由 paint() 直接写 style（量布局，不进 React 状态）。 */
function TrailMark({ kind, mark }: { kind: 'hover' | 'active'; mark: (node: HTMLSpanElement | null) => void }) {
  return (
    <span ref={mark} className="k-sidenav-trail" data-kind={kind} style={{ opacity: 0 }} aria-hidden="true">
      <span className="k-sidenav-line" />
      <svg className="k-sidenav-hook" width="12" height="7" viewBox="0 0 12 7" fill="none">
        <path d="M0.5 0a6 6 0 0 0 6 6H12" stroke="currentColor" strokeDasharray="2 2" />
      </svg>
    </span>
  )
}

function paint(mark: HTMLSpanElement | null, trail: Trail) {
  if (!mark) return
  mark.style.opacity = trail ? '1' : '0'
  if (!trail) return
  // 线与钩都读轨迹容器上的 --k-trail-h（px），用 translate 移动，不对 height / top 做过渡。
  mark.style.setProperty('--k-trail-h', `${trail.height}px`)
}

function Group({ group, current, rail }: { group: SideNavGroup; current?: string; rail: boolean }) {
  const list = useRef<HTMLDivElement>(null)
  const active = useRef<HTMLSpanElement | null>(null)
  const hover = useRef<HTMLSpanElement | null>(null)

  const trailTo = useCallback((id: string | undefined): Trail => {
    const box = list.current
    if (!box || !id) return null
    const link = box.querySelector<HTMLElement>(`[data-nav-id="${CSS.escape(id)}"]`)
    if (!link) return null
    return { height: Math.max(0, Math.round(link.offsetTop + link.offsetHeight / 2 - 6)) }
  }, [])

  useLayoutEffect(() => {
    const draw = () => paint(active.current, trailTo(current))
    draw()
    const box = list.current
    if (!box || typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(draw)
    observer.observe(box)
    return () => observer.disconnect()
  }, [current, group.items, trailTo])

  const point = (id: string | null) => paint(hover.current, id && id !== current ? trailTo(id) : null)

  return (
    <section className="k-sidenav-group" data-slot="side-nav-group">
      <h2 className="k-sidenav-title">
        {group.icon ? <span className="k-sidenav-title-icon">{group.icon}</span> : null}
        {group.title}
      </h2>
      <div ref={list} className="k-sidenav-items" onPointerLeave={() => point(null)}>
        {rail ? null : (
          <>
            <TrailMark kind="hover" mark={(node) => void (hover.current = node)} />
            <TrailMark kind="active" mark={(node) => void (active.current = node)} />
          </>
        )}
        <ul className="k-sidenav-list">
          {group.items.map((item) => (
            <li key={item.id}>
              <a
                href={item.href}
                className="k-sidenav-link"
                data-nav-id={item.id}
                aria-current={item.id === current ? 'page' : undefined}
                title={item.title}
                onPointerEnter={() => point(item.id)}
                onFocus={() => point(item.id)}
                onBlur={() => point(null)}
              >
                {group.items.some((entry) => entry.icon) ? (
                  <span className="k-sidenav-icon" aria-hidden="true">
                    {item.icon}
                  </span>
                ) : null}
                {group.items.some((entry) => entry.code) ? (
                  <span className="k-sidenav-code" data-slot="side-nav-code" aria-hidden={item.code ? undefined : true}>
                    {item.code}
                  </span>
                ) : null}
                <span className="k-sidenav-label">{item.label}</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

const text = (node: ReactNode): string => (typeof node === 'string' || typeof node === 'number' ? String(node) : '')

/** 侧栏导航：分组链接 + 当前项轨迹 + 悬停轨迹 + 过滤框。 */
export function SideNav({
  groups,
  current,
  header,
  footer,
  labels,
  searchLabel = labels?.search,
  emptyLabel = labels?.empty,
  searchHotkey = 'Mod+K',
  variant = 'default',
  ...rest
}: SideNavProps) {
  const [query, setQuery] = useState('')
  const input = useRef<HTMLInputElement>(null)
  const scroller = useRef<HTMLDivElement>(null)
  const { platform } = useHotkeyRegistry()
  const hotkeyId = `side-nav-search${useId()}`
  const hotkey = searchLabel && searchHotkey ? searchHotkey : null
  useHotkeys(
    hotkey
      ? [
          {
            id: hotkeyId,
            combo: hotkey,
            label: searchLabel!,
            allowInInput: true,
            handler: () => {
              input.current?.focus()
              input.current?.select()
            },
          },
        ]
      : [],
  )
  // 输入框右端的按键提示照平台写：Mac 是 ⌘K，别处 Ctrl+K。
  const hotkeyText = hotkey
    ? comboKeys(normalizeCombo(hotkey, platform), platform).join(platform === 'mac' ? '' : '+')
    : null

  // 当前项滚进可视区（只在 current 变了时）。
  useEffect(() => {
    const link = scroller.current?.querySelector<HTMLElement>('[aria-current="page"]')
    // 当前项在视口里就不动；不在就滚到它，并让组名也露出来（组太长时至少保证当前项可见）。
    const box = scroller.current
    if (!link || !box) return
    const view = box.getBoundingClientRect()
    const at = link.getBoundingClientRect()
    if (at.top >= view.top && at.bottom <= view.bottom - 48) return
    const section = link.closest('section')
    const top = section && at.bottom - section.getBoundingClientRect().top < view.height - 48 ? section : link
    // 只滚目录自己的滚动层：scrollIntoView 会连页面一起滚（侧栏吸顶时，打开页面就被带下去约 100px）。
    box.scrollTop += top.getBoundingClientRect().top - view.top
  }, [current])

  const needle = query.trim().toLowerCase()
  const shown = needle
    ? groups
        .map((group) => ({
          ...group,
          items: group.items.filter((item) =>
            [item.id, text(item.label), item.code ?? '', item.keywords ?? '', item.title ?? '']
              .join(' ')
              .toLowerCase()
              .includes(needle),
          ),
        }))
        .filter((group) => group.items.length > 0)
    : groups

  return (
    <nav
      className="k-sidenav"
      data-slot="side-nav"
      data-variant={variant === 'rail' ? 'rail' : undefined}
      aria-label={rest['aria-label']}
    >
      {header ? <div className="k-sidenav-head">{header}</div> : null}
      {searchLabel ? (
        <div className="k-sidenav-search">
          <input
            ref={input}
            type="search"
            value={query}
            placeholder={searchLabel}
            aria-label={searchLabel}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Escape') setQuery('')
              // ime-safe-enter-submit：中文输入法选词时的回车是确认候选，不是点第一个链接。
              if (event.nativeEvent.isComposing || event.keyCode === 229) return
              if (event.key === 'Enter') {
                const first = scroller.current?.querySelector<HTMLAnchorElement>('.k-sidenav-link')
                first?.click()
              }
            }}
          />
          {hotkeyText ? <kbd aria-hidden="true">{hotkeyText}</kbd> : null}
        </div>
      ) : null}
      <div ref={scroller} className="k-sidenav-scroll">
        {shown.map((group) => (
          <Group key={group.id} group={group} current={current} rail={variant === 'rail'} />
        ))}
        {shown.length === 0 ? <p className="k-sidenav-empty">{emptyLabel}</p> : null}
      </div>
      {footer ? <div className="k-sidenav-foot">{footer}</div> : null}
    </nav>
  )
}
