// SPDX-License-Identifier: MIT
// 点阵引擎接上动效驱动层（#303 合入 main）：经组件库起的点阵场由统一时钟推，定格时不走、步进多少走多少；
// data-motion="reduce" 时不订帧；换场时长缓动取令牌。能力不在（引擎自己开 requestAnimationFrame）时这几条会红。
import { afterEach, describe, expect, it } from 'vite-plus/test'
import { dotsMotion } from '@katana-ui/dots'
import { freezeMotion, resumeMotion, stepMotion } from '../lib/motion-driver/index.ts'
import { MOTION_TOKENS } from '../lib/motion-driver/tokens.ts'
import { createDotField } from './dot-field-model.ts'

const fakeCanvas = (motion: string | null) =>
  ({
    width: 0,
    height: 0,
    style: {},
    getContext: () => null,
    addEventListener: () => {},
    removeEventListener: () => {},
    closest: () => (motion === null ? null : { getAttribute: () => motion }),
  }) as unknown as HTMLCanvasElement

const options = { pattern: 'pulse', layout: 'square', shape: 'square', cols: 4, rows: 4 } as const

describe('点阵引擎接动效驱动层', () => {
  afterEach(() => resumeMotion())

  it('定格后不走，stepMotion 走多少点阵的时间就走多少（不钳成 50ms）', () => {
    freezeMotion()
    const field = createDotField(fakeCanvas(null), options)
    expect(field.time).toBe(0)
    stepMotion(16)
    expect(field.time).toBeCloseTo(0.016, 6)
    stepMotion(400)
    expect(field.time).toBeCloseTo(0.416, 6)
    field.destroy()
    stepMotion(100)
    expect(field.time).toBeCloseTo(0.416, 6)
  })

  it('data-motion="reduce" 时不订帧，时间停在 0', () => {
    freezeMotion()
    const field = createDotField(fakeCanvas('reduce'), options)
    stepMotion(200)
    expect(field.time).toBe(0)
    field.destroy()
  })

  it('换场的时长与缓动是令牌：整场 gentle、每格 hover、缓动 gentle', () => {
    createDotField(fakeCanvas(null), options).destroy()
    const motion = dotsMotion()
    expect(motion.morphMs).toBe(MOTION_TOKENS.gentle.ms)
    expect(motion.cellMs).toBe(MOTION_TOKENS.hover.ms)
    expect(motion.ease).toBe(MOTION_TOKENS.gentle.ease)
  })
})
