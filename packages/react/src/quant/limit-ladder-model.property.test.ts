// SPDX-License-Identifier: MIT
// quant/limit-ladder-model.ts 的性质测试（#433 梯队五项）：期望由逐只票展开后朴素数出来，不经被测函数。
import fc from 'fast-check'
import { describe, expect, it } from 'vite-plus/test'
import { ladderStats } from './limit-ladder-model.ts'

const RUNS = Number(process.env.FC_RUNS ?? 300)
const SEED = process.env.FC_SEED === undefined ? undefined : Number(process.env.FC_SEED)
const params = { numRuns: RUNS, ...(SEED === undefined ? {} : { seed: SEED }) }

const status = fc.constantFrom('sealed', 'broken', 'down', 'none')
const tiers = fc.uniqueArray(fc.integer({ min: 1, max: 12 }), { maxLength: 10 }).chain((boards) =>
  fc.tuple(
    ...boards.map((board) =>
      fc.record({
        board: fc.constant(board),
        items: fc.array(fc.record({ status }), { maxLength: 6 }),
        promoted: fc.option(
          fc
            .integer({ min: 0, max: 20 })
            .chain((total) => fc.tuple(fc.integer({ min: 0, max: total }), fc.constant(total))),
          { nil: undefined },
        ),
      }),
    ),
  ),
)

describe('梯队五项：性质（fast-check）', () => {
  it('首板 + 2 板以上 = 封住的只数；各项非负', () => {
    fc.assert(
      fc.property(tiers, (t) => {
        const s = ladderStats(t)
        const flat = t.flatMap((tier) => tier.items.map((item) => ({ board: tier.board, ...item })))
        const sealed = flat.filter((x) => x.status === 'sealed')
        expect(s.sealed).toBe(sealed.length)
        expect(s.firstBoard).toBe(sealed.filter((x) => x.board === 1).length)
        expect(s.ge2).toBe(sealed.filter((x) => x.board >= 2).length)
        expect(s.firstBoard + s.ge2).toBe(s.sealed)
      }),
      params,
    )
  })

  it('完整度在 [0, 1]；最高封板不到 3 是 null；2 到最高每档都有封住的票时正好是 1；断一档就小于 1', () => {
    fc.assert(
      fc.property(tiers, (t) => {
        const s = ladderStats(t)
        const sealedBoards = new Set(
          t.filter((tier) => tier.items.some((i) => i.status === 'sealed')).map((x) => x.board),
        )
        const top = Math.max(0, ...sealedBoards)
        if (top < 3) {
          expect(s.completeness).toBeNull()
          return
        }
        const full = Array.from({ length: top - 1 }, (_, k) => k + 2).every((b) => sealedBoards.has(b))
        expect(s.completeness!).toBeGreaterThan(0)
        expect(s.completeness!).toBeLessThanOrEqual(1)
        expect(s.completeness === 1).toBe(full)
      }),
      params,
    )
  })

  it('晋级率在 [0, 100]，没有候选是 null；最高板是有层的最大板位', () => {
    fc.assert(
      fc.property(tiers, (t) => {
        const s = ladderStats(t)
        const total = t.reduce((sum, x) => sum + (x.promoted?.[1] ?? 0), 0)
        if (total === 0) expect(s.promoteRate).toBeNull()
        else {
          expect(s.promoteRate!).toBeGreaterThanOrEqual(0)
          expect(s.promoteRate!).toBeLessThanOrEqual(100)
        }
        expect(s.highest).toBe(t.length === 0 ? null : Math.max(...t.map((x) => x.board)))
      }),
      params,
    )
  })

  it('照 tick-stock-panel 的用例：最高 5 板只有 2 板和 5 板 → 0.5；{2,3} 最高 3 → 1', () => {
    const tier = (board: number) => ({ board, items: [{ status: 'sealed' }] })
    expect(ladderStats([tier(1), tier(2), tier(5)]).completeness).toBe(0.5)
    expect(ladderStats([tier(2), tier(3)]).completeness).toBe(1)
  })
})
