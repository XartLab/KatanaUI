// SPDX-License-Identifier: MIT
import { useLayoutEffect, useRef, type RefObject } from 'react'
import { carryCurve } from '../lib/motion-driver/curves.ts'
import { subscribeFrames } from '../lib/motion-driver/ticker.ts'
import { MOTION_TOKENS, STAGGER_MAX, staggerMs } from '../lib/motion-driver/tokens.ts'
import { useMotionReduced } from '../lib/motion-preference.tsx'
import type { SwarmDot } from './beeswarm-model.ts'

type Pose = {
  x: number
  y: number
  r: number
  vx: number
  vy: number
  vr: number
}

type Particle = Pose & {
  node: SVGCircleElement
  target: SwarmDot
  advance?: (dt: number) => boolean
}

function paint(point: Particle) {
  point.node.setAttribute('cx', String(point.x))
  point.node.setAttribute('cy', String(point.y))
  point.node.setAttribute('r', String(Math.max(0, point.r)))
}

// 切换指标或重分组时从屏幕当前的位置和速度接上。还没起步的点按新横坐标依次启动。
export function swarmTransition(pose: Pose, dot: SwarmDot, fraction: number) {
  const token = MOTION_TOKENS.gentle
  const curve = (from: number, to: number, speed: number) =>
    carryCurve(token.ease, token.s, from, to, speed, token.carryK)
  const x = curve(pose.x, dot.x, pose.vx)
  const y = curve(pose.y, dot.y, pose.vy)
  const r = curve(pose.r, dot.r, pose.vr)
  let time = pose.vx || pose.vy || pose.vr ? 0 : -staggerMs(fraction * STAGGER_MAX)
  return (dt: number) => {
    const previous = Math.max(0, time)
    time += dt
    if (time <= previous) return true
    const t = time / 1000
    const last = t < token.s ? 1000 / (time - previous) : 0
    const nextX = x(t)
    const nextY = y(t)
    const nextR = r(t)
    pose.vx = (nextX - pose.x) * last
    pose.vy = (nextY - pose.y) * last
    pose.vr = (nextR - pose.r) * last
    pose.x = nextX
    pose.y = nextY
    pose.r = nextR
    return t < token.s
  }
}

export function useSwarmMotion(container: RefObject<SVGGElement | null>, dots: readonly SwarmDot[], width: number) {
  const reduced = useMotionReduced()
  const particles = useRef(new Map<string, Particle>())
  const stop = useRef<(() => void) | undefined>(undefined)

  useLayoutEffect(() => {
    const nodes = container.current?.querySelectorAll('circle')
    if (!nodes) return
    const next = new Map<string, Particle>()
    let moving = false
    dots.forEach((dot, index) => {
      const node = nodes[index]
      if (!node) return
      const prior = particles.current.get(dot.item.id)
      const point: Particle = prior ?? {
        x: dot.x,
        y: dot.baseline,
        r: 0,
        vx: 0,
        vy: 0,
        vr: 0,
        node,
        target: dot,
      }
      point.node = node
      if (reduced) {
        Object.assign(point, { x: dot.x, y: dot.y, r: dot.r, vx: 0, vy: 0, vr: 0, advance: undefined })
      } else if (!prior || point.target.x !== dot.x || point.target.y !== dot.y || point.target.r !== dot.r) {
        point.advance = swarmTransition(point, dot, dot.x / width)
      }
      point.target = dot
      next.set(dot.item.id, point)
      paint(point)
      if (point.advance) moving = true
    })
    particles.current = next
    if (!moving) {
      stop.current?.()
      stop.current = undefined
    } else if (!stop.current) {
      // 整图共用一个订阅，帧内不触发 React 渲染。相同布局的新数组不会重启运动。
      stop.current = subscribeFrames((_, dt) => {
        let pending = false
        for (const point of particles.current.values()) {
          if (!point.advance) continue
          if (point.advance(dt)) pending = true
          else point.advance = undefined
          paint(point)
        }
        if (!pending) {
          stop.current?.()
          stop.current = undefined
        }
      })
    }
  }, [container, dots, width, reduced])
  useLayoutEffect(
    () => () => {
      stop.current?.()
      stop.current = undefined
    },
    [],
  )
  return particles
}
