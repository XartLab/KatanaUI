// SPDX-License-Identifier: MIT
// 改自 SmoothUI dynamic-island（https://github.com/educlopez/smoothui ，MIT，© 2024 Eduardo Calvo）
// 通知岛：一个胶囊，内容换了它就弹着变成新内容的大小（成交回报、炸板提醒、连接状态）；旧内容模糊淡出、新内容从略小处模糊淡入。
// 与原件的差别：原件内置的天气、来电、音乐播放器都是营销演示，这里只留「胶囊 + 内容切换」这一层，内容全由调用方给（children + view 键）；
// 颜色换成 token（底 --bg-000、线 --line-200）；读屏名必填，内容换了作为礼貌播报（aria-live）。
import { AnimatePresence, motion } from 'motion/react'
import type { ReactNode } from 'react'
import { cn } from '../lib/cn.ts'
import { snappy } from '../lib/motion.ts'

// 原件是 0.25 秒、bounce 0.3 到 0.5 的弹簧；收归 snappy 令牌曲线（#415），bounce 参数保留但不再生效。
// 新内容比岛先晚 0.05 秒才显现（原件的 delay），等岛的大小先动起来。
const CONTENT_DELAY = 0.05
// 胶囊的圆角（像素）：原件固定 32，内容高了也不变成圆形。
const ISLAND_RADIUS = 32

export type DynamicIslandProps = {
  /** Key of the content on show; when it changes the island morphs to the new content. */
  view: string
  /** The content of the current view. */
  children: ReactNode
  /** Accessible name of the island; its content is announced politely when the view changes. */
  label: string
  /** Deprecated and ignored: the morph runs on the snappy token curve (#415). Kept so existing callers still compile. */
  bounce?: number
  /** Extra class name on the outer row. */
  className?: string
}

export function DynamicIsland({ view, children, label, className }: DynamicIslandProps) {
  const spring = snappy
  return (
    <div className={cn('flex w-full justify-center', className)} data-slot="dynamic-island">
      <motion.div
        layout
        role="status"
        aria-live="polite"
        aria-label={label}
        data-view={view}
        data-slot="dynamic-island-body"
        className="w-fit min-w-[100px] overflow-hidden border border-line-strong bg-(color:--k-surface-sunken-background) text-(color:--k-content-primary-foreground) shadow-[var(--lift)]"
        style={{ borderRadius: ISLAND_RADIUS }}
        transition={spring}
      >
        {/* 第一次出现直接显示，只有换内容才淡入：否则挂上的头几百毫秒胶囊是空的。 */}
        <AnimatePresence initial={false} mode="popLayout">
          <motion.div
            key={view}
            initial={{ opacity: 0, scale: 0.9, filter: 'blur(5px)' }}
            animate={{ opacity: 1, scale: 1, filter: 'blur(0px)', transition: { delay: CONTENT_DELAY } }}
            transition={spring}
          >
            {children}
          </motion.div>
        </AnimatePresence>
      </motion.div>
    </div>
  )
}
