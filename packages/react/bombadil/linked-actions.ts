// SPDX-License-Identifier: MIT
import {
  actions,
  extract,
  getFingerprint,
  registerCustomAction,
  type ActionTemplate,
} from '@antithesishq/bombadil/browser'

// 模拟示例里的真实输入。先让控件滚进视口，只有中心能命中控件才生成点击，不穿透浮层。
const reveal = registerCustomAction('revealKatanaExample', (doc, _window, selector: string, index: number) => {
  doc.querySelectorAll(selector)[index]?.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'instant' })
  return Promise.resolve()
})

const roots = [
  '[data-testid=grid-selection]',
  '[data-testid=grid-columns]',
  '[data-gallery=link-group] [data-slot=link-watch]',
  '[data-gallery=link-group] [data-link-chart]',
  '[data-gallery=event-timeline] [data-slot=event-timeline][aria-label="事件流"]',
  '[data-gallery=data-link]',
  '[data-page=data-link] [aria-label="数据情形"]',
  '[data-page=data-link] [data-case=execution]',
  '[data-testid=a2ui-linked] [data-slot=branch-graph]',
  '[data-testid=a2ui-linked] [data-slot=ai-insight-card]',
  '[data-testid=a2ui-linked] [data-slot=agent-handoffs]',
  '[data-testid=a2ui-linked] [data-slot=beeswarm]',
]
const controls =
  'button:not(:disabled), [role=checkbox], [role=option], [data-row], [data-row-control], [role=slider], circle[data-id]'
const tracks = '.k-tl-track, [data-slot=beeswarm], [data-slot=crosshair-strip], [role=slider]'
const targets = extract(({ document: doc, window }) => {
  const points: { point: { x: number; y: number }; fingerprint: ReturnType<typeof getFingerprint> }[] = []
  const drags: { from: { x: number; y: number }; to: { x: number; y: number } }[] = []
  const outside: { selector: string; index: number }[] = []
  const blocked = doc.querySelector(
    '[role=dialog]:not([data-state=closed]),[role=alertdialog]:not([data-state=closed]),[role=menu]:not([data-state=closed])',
  )
  const hit = (element: Element, x: number, y: number) =>
    x > 0 && y > 0 && x < window.innerWidth && y < window.innerHeight && element.contains(doc.elementFromPoint(x, y))
  const inspect = (element: Element, selector: string, index: number, button: boolean) => {
    if (blocked || element.closest('[inert],[aria-disabled=true]')) return
    const r = element.getBoundingClientRect()
    if (!r.width || !r.height) return
    const cx = r.left + r.width / 2,
      cy = r.top + r.height / 2
    if (!hit(element, cx, cy)) {
      if (r.top < 0 || r.bottom > window.innerHeight || r.left < 0 || r.right > window.innerWidth)
        outside.push({ selector, index })
      return
    }
    if (button) points.push({ point: { x: cx, y: cy }, fingerprint: getFingerprint(element) })
    if (element.matches(tracks) && r.width > 30) {
      const y = element.matches('.k-tl-track') ? r.top + 7 : cy
      for (const [start, end] of [
        [0.18, 0.78],
        [0.85, 0.42],
        [0.072, 0.048],
      ] as const) {
        const x = r.left + start * r.width,
          to = r.left + end * r.width
        if (hit(element, x, y) && hit(element, to, y)) drags.push({ from: { x, y }, to: { x: to, y } })
      }
    }
  }
  for (const root of roots) {
    const selector = root + ' :is(' + controls + ',' + tracks + ')'
    const items = doc.querySelectorAll(selector)
    items.forEach((node, index) => inspect(node, selector, index, node.matches(controls)))
    doc.querySelectorAll(root).forEach((node, index) => {
      if (node.matches(tracks)) inspect(node, root, index, false)
    })
  }
  const summaries =
    '[data-gallery=a2ui-catalog] details:not([open]) > summary,[data-page=data-link] details:not([open]) > summary'
  doc.querySelectorAll(summaries).forEach((item, index) => {
    if (/^(成交联动 · 蜂群图|边界数据)/.test(item.textContent?.trim() ?? '')) inspect(item, summaries, index, true)
  })
  return { points, drags, outside }
})

export const exampleClicks = actions(() => targets.current.points.map((Click) => ({ Click })))
export const exampleDrags = actions(() =>
  targets.current.drags.map(({ from, to }): ActionTemplate => ({
    MouseDrag: { from, to, steps: [5, 14], delayMillis: [0, 18] },
  })),
)
export const exampleScroll = actions(() =>
  targets.current.outside.map(({ selector, index }) => reveal(selector, index)),
)
