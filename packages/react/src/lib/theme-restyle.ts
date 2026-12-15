// SPDX-License-Identifier: MIT
// 换主题不闪（#460，取法 ELY NSH UI motion.rs 的 restyle）：根节点或任意子树的 data-theme / data-updown / data-density 一变，
// 这一帧里所有过渡时长为 0、已经起了的过渡跳到终点，颜色直接落到新主题；两帧后再恢复，之后的交互照常有过渡。
// 主题由应用自己写在根节点上，库不管谁来切，所以做成一个监听：应用启动时调一次 installThemeRestyle()，返回的函数用来卸载。

export const RESTYLING = 'data-k-restyling'
export const RESTYLE_ATTRIBUTES = ['data-theme', 'data-updown', 'data-density'] as const

/** 给根节点装上监听；返回卸载函数。没有 document 的环境（SSR、单测）什么都不做。 */
export function installThemeRestyle(root: HTMLElement | undefined = globalThis.document?.documentElement): () => void {
  if (!root || typeof MutationObserver === 'undefined') return () => {}
  let frame = 0
  const release = () => {
    frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => {
        frame = 0
        root.removeAttribute(RESTYLING)
      })
    })
  }
  const observer = new MutationObserver((records) => {
    root.setAttribute(RESTYLING, '')
    // 换主题与这次回调之间有人同步读了样式（下拉收起、框架量布局），过渡已按旧时长起了，时长改 0 停不下它：
    // 把变了属性的那棵子树上正在跑的过渡直接跳到终点。关键帧动画（CSSAnimation）不动。
    if (typeof CSSTransition !== 'undefined')
      for (const target of new Set(records.map((r) => r.target)))
        if (target instanceof Element && target.getAnimations)
          for (const a of target.getAnimations({ subtree: true })) if (a instanceof CSSTransition) a.finish()
    if (frame) cancelAnimationFrame(frame)
    release()
  })
  observer.observe(root, { attributes: true, subtree: true, attributeFilter: [...RESTYLE_ATTRIBUTES] })
  return () => {
    observer.disconnect()
    if (frame) cancelAnimationFrame(frame)
    root.removeAttribute(RESTYLING)
  }
}
