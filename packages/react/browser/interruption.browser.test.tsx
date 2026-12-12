// SPDX-License-Identifier: MIT
// 打断（#415）：全部走令牌曲线后，曲线被打断时从当前位置重新起算、不接速度；跟手 / 跟滚动的值与拖拽松手用接速度的 carry。
// manual 时钟逐帧推，量「掉头那一帧接着当前位置」「单帧位移不超过总位移的三分之一」（同 state-geometry 的判据），接速度的再量速度连续。
import { motion, useFollowValue, useMotionValue, type MotionValue } from 'motion/react'
import { useLayoutEffect, useState } from 'react'
import { afterEach, beforeEach, describe, expect, test } from 'vite-plus/test'
import { carry, settle, snappy } from '../src/lib/motion.ts'
import type { MotionClock } from '../src/lib/motion-driver/clock.ts'
import { connectAllEngines } from '../src/lib/motion-driver/control.ts'
import { readFrame } from '../src/lib/motion-driver/trajectory.ts'
import { PowerOffSlide } from '../src/index.ts'
import { mount } from './render.tsx'

let clock: MotionClock
beforeEach(() => {
  delete document.documentElement.dataset.motion
  clock = connectAllEngines()
  clock.manual()
})
afterEach(() => {
  clock.auto()
  document.documentElement.dataset.motion = 'system'
})

const maxStep = (xs: number[]) => xs.slice(1).reduce((m, x, i) => Math.max(m, Math.abs(x - xs[i]!)), 0)
const steps = (read: () => number, n: number) =>
  Array.from({ length: n }, () => {
    clock.step()
    return read()
  })

describe('令牌曲线中途掉头：位置连续，不跳', () => {
  test('motion 元素 snappy 往 120px 走到一半掉头回 0：掉头那帧接着当前位置，全程单帧 ≤ 总位移三分之一，最后回到 0', async () => {
    const handle: { set?: (v: boolean) => void } = {}
    function Host() {
      const [open, setOpen] = useState(false)
      useLayoutEffect(() => {
        handle.set = setOpen
      }, [])
      return (
        <motion.div
          data-testid="box"
          animate={{ x: open ? 120 : 0 }}
          initial={false}
          transition={snappy}
          style={{ width: 20, height: 20 }}
        />
      )
    }
    await mount(<Host />)
    const box = document.querySelector<HTMLElement>('[data-testid="box"]')!
    const x = () => readFrame(box).x
    handle.set!(true)
    await new Promise((r) => setTimeout(r, 30))
    const going = [x(), ...steps(x, 4)]
    const atTurn = going.at(-1)!
    expect(atTurn, '走到一半').toBeGreaterThan(20)
    expect(atTurn).toBeLessThan(110)
    handle.set!(false)
    await new Promise((r) => setTimeout(r, 30))
    const back = steps(x, 30)
    expect(Math.abs(back[0]! - atTurn), '掉头那帧接着当前位置').toBeLessThanOrEqual(atTurn / 3)
    expect(maxStep([...going, ...back]), '没有单帧跳变').toBeLessThanOrEqual(120 / 3)
    expect(back.at(-1)).toBe(0)
  })
})

describe('接速度的跟随（carry，跟手 / 跟滚动的件共用）', () => {
  const lag: { carry?: number } = {}
  test('源每帧往前挪、途中掉头：跟随值位置连续，速度逐帧连续（相邻两帧速度差不超过最大速度的四分之一）', async () => {
    const box: { source?: MotionValue<number> } = {}
    function Host() {
      const source = useMotionValue(0)
      const followed = useFollowValue(source, carry('settle'))
      useLayoutEffect(() => {
        box.source = source
      }, [source])
      return <motion.div data-testid="follower" style={{ x: followed, width: 20, height: 20 }} />
    }
    await mount(<Host />)
    const el = document.querySelector<HTMLElement>('[data-testid="follower"]')!
    const x = () => readFrame(el).x
    const xs = [x()]
    // 源像指针一样每帧动：前 15 帧往右 8px / 帧，再往左 8px / 帧 15 帧，然后停。
    for (let i = 0; i < 30; i++) {
      box.source!.set(box.source!.get() + (i < 15 ? 8 : -8))
      clock.step()
      xs.push(x())
    }
    xs.push(...steps(x, 60))
    const v = xs.slice(1).map((p, i) => p - xs[i]!)
    const peak = Math.max(...v.map(Math.abs))
    const jerk = v.slice(1).reduce((m, d, i) => Math.max(m, Math.abs(d - v[i]!)), 0)
    expect(peak, '跟上了').toBeGreaterThan(1)
    expect(jerk, `速度连续：最大速度 ${peak.toFixed(2)}px/帧，相邻两帧速度差 ${jerk.toFixed(2)}`).toBeLessThanOrEqual(
      peak / 4,
    )
    expect(Math.abs(xs.at(-1)!), '最后回到源的位置').toBeLessThanOrEqual(0.5)
    lag.carry = Math.max(...xs.slice(0, 16))
    const overshoot = Math.min(...xs.slice(16))
    expect(overshoot, '源停在 0 之后不越过去太多（同 settle 弹簧的阻尼）').toBeGreaterThan(-20)
  })

  test('对照：useFollowValue 配普通的 settle（tween）根本不平滑——motion 的跟随把秒当毫秒，等于直接跳到源；所以跟随只能用 carry', async () => {
    const box: { source?: MotionValue<number> } = {}
    function Host() {
      const source = useMotionValue(0)
      const followed = useFollowValue(source, settle)
      useLayoutEffect(() => {
        box.source = source
      }, [source])
      return <motion.div data-testid="plain" style={{ x: followed, width: 20, height: 20 }} />
    }
    await mount(<Host />)
    const el = document.querySelector<HTMLElement>('[data-testid="plain"]')!
    for (let i = 0; i < 10; i++) {
      box.source!.set(box.source!.get() + 8)
      clock.step()
      clock.step()
      expect(readFrame(el).x).toBe(box.source!.get())
    }
    expect(lag.carry, '同一段源 carry 确有平滑：源掉头前跟到的比源少').toBeLessThan(120)
  })
})

describe('拖拽松手（PowerOffSlide）', () => {
  const pointer = (type: string, target: EventTarget, clientX: number, clientY: number) =>
    target.dispatchEvent(
      new PointerEvent(type, {
        bubbles: true,
        cancelable: true,
        composed: true,
        clientX,
        clientY,
        pointerId: 1,
        pointerType: 'mouse',
        isPrimary: true,
        button: 0,
        buttons: type === 'pointerup' ? 0 : 1,
      }),
    )

  test('拖到一半松手：圆钮从松手处接着当前位置回到 0，松手那帧不跳，全程单帧 ≤ 总位移三分之一', async () => {
    await mount(<PowerOffSlide label="滑动关机" busyLabel="关机中" icon={<span>⏻</span>} onConfirm={() => {}} />)
    const knob = document.querySelector<HTMLElement>('[data-slot="power-off-slide-knob"]')!
    const box = knob.getBoundingClientRect()
    const x0 = box.left + box.width / 2
    const y0 = box.top + box.height / 2
    const x = () => readFrame(knob).x
    pointer('pointerdown', knob, x0, y0)
    clock.step()
    const dragged = [x()]
    for (let i = 1; i <= 8; i++) {
      pointer('pointermove', window, x0 + i * 12, y0)
      clock.step()
      dragged.push(x())
    }
    const atRelease = dragged.at(-1)!
    expect(atRelease, '拖动跟手').toBeGreaterThan(60)
    expect(atRelease).toBeLessThan(160)
    pointer('pointerup', window, x0 + 96, y0)
    const back = steps(x, 40)
    expect(Math.abs(back[0]! - atRelease), '松手那帧接着当前位置').toBeLessThanOrEqual(atRelease / 3)
    // 接速度：松手时正往右拖（12px / 帧），松手后第一帧仍顺着往右，再掉头回来；不接速度的曲线会当场掉头。
    expect(Math.max(...back.slice(0, 4)), '松手后顺着拖动方向再走一点').toBeGreaterThan(atRelease + 1)
    expect(maxStep(back), '回弹没有单帧跳变').toBeLessThanOrEqual(atRelease / 3)
    expect(Math.abs(back.at(-1)!), '回到起点').toBeLessThanOrEqual(0.5)
  })
})
