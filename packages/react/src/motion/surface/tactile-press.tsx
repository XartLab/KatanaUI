// SPDX-License-Identifier: MIT
// 拟物按压外壳（#387，灵感 vibedesign.tips 的拟物按钮）：包住 Button 等任意可点元素，给它一块有高度的壳。
// 光从固定方位来（light，默认左上），影子朝反方向投；按下时壳子朝影子方向挪 (静止高度 − 按下高度)，影子在桌面上的落点不动（lib/tactile-light.ts）。
// 指针与键盘（Enter、空格）按下都生效；里面的 k-press 自己不再下沉（fx2b.css），免得沉两次。过渡走 --press-* 令牌，位移乘 --k-motion（减少动态效果时不动）。
import { useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react'
import { cn } from '../../lib/cn.ts'
import { DEFAULT_LIGHT_DEG, shadowCss, tactileFrame, type TactileVariant } from '../../lib/tactile-light.ts'

export type TactilePressProps = {
  /** The clickable element(s) inside, e.g. a Button. */
  children: ReactNode
  /** raised: soft drop shadow; keycap: a hard extruded side; soft: neumorphic, pressing turns it into an inset. */
  variant?: TactileVariant
  /** Where the light comes from, degrees clockwise from straight up (default 330, top-left). */
  light?: number
  /** Show the pressed state without pressing: for docs and screenshots. */
  pressed?: boolean
  /** Corner radius of the shell; defaults to the control radius. */
  radius?: string
  /** Extra class on the outer wrapper. */
  className?: string
}

const PRESS_KEYS = new Set(['Enter', ' '])
const isDisabled = (target: EventTarget) =>
  target instanceof Element && target.closest(':disabled, [aria-disabled="true"], [data-disabled]') !== null

export function TactilePress({
  children,
  variant = 'raised',
  light = DEFAULT_LIGHT_DEG,
  pressed,
  radius,
  className,
}: TactilePressProps) {
  const [down, setDown] = useState(false)
  const frame = tactileFrame(variant, light)
  const press = (event: PointerEvent | KeyboardEvent) => {
    if (!isDisabled(event.target)) setDown(true)
  }
  const release = () => setDown(false)
  const style = {
    '--k-in-tactile-rest': shadowCss(frame.restLayers),
    '--k-in-tactile-down': shadowCss(frame.pressedLayers),
    '--k-in-tactile-dx': `${frame.press.x}px`,
    '--k-in-tactile-dy': `${frame.press.y}px`,
    ...(radius ? { '--k-in-tactile-radius': radius } : null),
  } as CSSProperties

  return (
    <span
      className={cn('k-tactile', className)}
      data-slot="tactile-press"
      data-variant={variant}
      data-pressed={(pressed ?? down) ? '' : undefined}
      onBlur={release}
      onKeyDown={(event) => {
        if (PRESS_KEYS.has(event.key) && !event.repeat) press(event)
      }}
      onKeyUp={(event) => {
        if (PRESS_KEYS.has(event.key)) release()
      }}
      onPointerCancel={release}
      onPointerDown={(event) => {
        if (event.button === 0) press(event)
      }}
      onPointerLeave={release}
      onPointerUp={release}
      style={style}
    >
      {children}
    </span>
  )
}
