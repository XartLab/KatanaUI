// SPDX-License-Identifier: MIT
import { afterEach, describe, expect, it, vi } from 'vite-plus/test'
import { createClock, installClock, type FrameSource } from './clock.ts'
import { connectAllEngines } from './control.ts'
import { clockRandom, createRandom, resetRandom, seedRandom } from './random.ts'
import { clockFrame, clockInterval, clockNow, clockTimeout, clockWallNow, setWallTime } from './timers.ts'

function fakeSource(start = 1000) {
  let t = start
  const pending = new Map<number, (time: number) => void>()
  let id = 0
  const source: FrameSource = {
    now: () => t,
    request: (cb) => {
      pending.set(++id, cb)
      return id
    },
    cancel: (i) => void pending.delete(i),
  }
  return {
    source,
    advance: (ms: number) => {
      t += ms
    },
  }
}

describe('统一定时器与墙上时钟（#589 A1）', () => {
  const cleanups: (() => void)[] = []
  afterEach(() => {
    while (cleanups.length) cleanups.pop()!()
    resetRandom()
  })

  it('manual 模式下 wallNow 与 now 一并冻结，仅随 step / seek 精确推进', () => {
    const fake = fakeSource(500)
    const clock = createClock(fake.source)
    cleanups.push(installClock(clock))
    cleanups.push(setWallTime(1_700_000_000_000))
    clock.manual()

    expect(clockNow()).toBe(500)
    expect(clockWallNow()).toBe(1_700_000_000_000)
    fake.advance(5000)
    expect(clockNow()).toBe(500)
    expect(clockWallNow()).toBe(1_700_000_000_000)

    clock.step(250)
    expect(clockNow()).toBe(750)
    expect(clockWallNow()).toBe(1_700_000_000_250)

    clock.seek(1500)
    expect(clockNow()).toBe(1500)
    expect(clockWallNow()).toBe(1_700_000_001_000)
  })

  it('manual 模式下 clockTimeout 按到期先后顺序触发，支持链式调度与取消', () => {
    const fake = fakeSource(0)
    const clock = createClock(fake.source)
    cleanups.push(installClock(clock))
    clock.manual()

    const order: string[] = []
    cleanups.push(
      clockTimeout(() => {
        order.push('b@100')
        cleanups.push(clockTimeout(() => order.push('chained@150'), 50))
      }, 100),
    )
    cleanups.push(clockTimeout(() => order.push('a@40'), 40))
    const cancelC = clockTimeout(() => order.push('cancelled@60'), 60)
    cancelC()

    clock.step(30)
    expect(order).toEqual([])
    clock.step(70)
    expect(order).toEqual(['a@40', 'b@100'])
    clock.step(50)
    expect(order).toEqual(['a@40', 'b@100', 'chained@150'])
  })

  it('manual 模式下 clockInterval 按周期严格步进，退订后不再触发', () => {
    const fake = fakeSource(0)
    const clock = createClock(fake.source)
    cleanups.push(installClock(clock))
    clock.manual()

    const hits: number[] = []
    const stop = clockInterval(() => hits.push(clockNow()), 100)
    cleanups.push(stop)

    clock.step(50)
    expect(hits).toEqual([])
    clock.step(300)
    expect(hits).toEqual([100, 200, 300])
    stop()
    clock.step(500)
    expect(hits).toHaveLength(3)
  })

  it('单次 step 跨过多级链式定时器时，回调读到自身到期时间且链条完整触发', () => {
    const fake = fakeSource(0)
    const clock = createClock(fake.source)
    cleanups.push(installClock(clock))
    cleanups.push(setWallTime(1_700_000_000_000))
    clock.manual()

    const log: string[] = []
    cleanups.push(
      clockTimeout(() => {
        log.push(`t1@${clockNow()}:${clockWallNow() - 1_700_000_000_000}`)
        cleanups.push(
          clockTimeout(() => {
            log.push(`t2@${clockNow()}:${clockWallNow() - 1_700_000_000_000}`)
            cleanups.push(clockTimeout(() => log.push(`t3@${clockNow()}`), 40))
          }, 50),
        )
      }, 100),
    )

    clock.step(200)
    expect(log).toEqual(['t1@100:100', 't2@150:150', 't3@190'])
    expect(clockNow()).toBe(200)
  })

  it('冻结、推进、恢复自动模式、再次冻结全程保持同一条连续单调时间轴', () => {
    const fake = fakeSource(100)
    const clock = createClock(fake.source)
    cleanups.push(installClock(clock))

    expect(clockNow()).toBe(100)
    clock.manual()
    fake.advance(10_000)
    clock.step(100)
    expect(clockNow()).toBe(200)

    clock.auto()
    expect(clockNow()).toBe(200)
    fake.advance(50)
    expect(clockNow()).toBe(250)

    clock.manual()
    expect(clockNow()).toBe(250)
    fake.advance(5_000)
    expect(clockNow()).toBe(250)
    clock.step(25)
    expect(clockNow()).toBe(275)
  })

  it('clockFrame 冻结时不触发，嵌套调度推迟到下一帧而非同一帧', () => {
    const fake = fakeSource(10)
    const clock = createClock(fake.source)
    cleanups.push(installClock(clock))
    clock.manual()

    const seen: string[] = []
    cleanups.push(
      clockFrame(() => {
        seen.push('f1')
        cleanups.push(clockFrame(() => seen.push('f2')))
      }),
    )
    expect(seen).toEqual([])
    clock.step(16)
    expect(seen).toEqual(['f1'])
    clock.step(16)
    expect(seen).toEqual(['f1', 'f2'])
  })

  it('假定时器环境下残留的未取消条目，切回真定时器后不再被模式切换复活', async () => {
    const fake = fakeSource(0)
    const clock = createClock(fake.source)
    cleanups.push(installClock(clock))

    let fired = 0
    vi.useFakeTimers()
    try {
      clockTimeout(() => {
        fired += 1
      }, 20)
    } finally {
      vi.useRealTimers()
    }

    clock.manual()
    clock.auto()
    await new Promise((resolve) => setTimeout(resolve, 60))
    expect(fired).toBe(0)
  })

  it('切换全局时钟后，旧时钟上登记的定时器不会被新时钟重挂或触发', () => {
    const clockA = createClock(fakeSource(0).source)
    cleanups.push(installClock(clockA))
    clockA.manual()
    let firedA = 0
    cleanups.push(
      clockTimeout(() => {
        firedA += 1
      }, 50),
    )

    const clockB = createClock(fakeSource(0).source)
    cleanups.push(installClock(clockB))
    clockB.manual()
    clockB.step(200)
    expect(firedA).toBe(0)
  })

  it('connectAllEngines 会接上统一定时器，定格步进按整数倍精确推进周期定时器', () => {
    const clock = createClock(fakeSource(0).source)
    cleanups.push(installClock(clock))
    connectAllEngines().manual()
    let ticks = 0
    cleanups.push(
      clockInterval(() => {
        ticks += 1
      }, 200),
    )
    for (let i = 0; i < 8; i += 1) clock.step(200)
    expect(ticks).toBe(8)
  })
})

describe('统一随机源（#589 A1）', () => {
  afterEach(() => resetRandom())

  it('同一种子产出完全一致的 [0, 1) 序列，还原函数恢复先前状态', () => {
    const a = createRandom(42)
    const b = createRandom(42)
    const seqA = Array.from({ length: 8 }, () => a())
    const seqB = Array.from({ length: 8 }, () => b())
    expect(seqA).toEqual(seqB)
    for (const v of seqA) {
      expect(v).toBeGreaterThanOrEqual(0)
      expect(v).toBeLessThan(1)
    }

    const restore1 = seedRandom(123)
    const first = [clockRandom(), clockRandom()]
    const restore2 = seedRandom(123)
    const second = [clockRandom(), clockRandom()]
    expect(second).toEqual(first)
    restore2()
    restore1()
    const live = clockRandom()
    expect(live).toBeGreaterThanOrEqual(0)
    expect(live).toBeLessThan(1)
  })

})
