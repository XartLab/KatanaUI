// SPDX-License-Identifier: MIT
// lettering-engine.ts 与原版 XartLab/design-pipeline skill/tools/template-bank/lettering.cjs（039d5e9）逐字对账。
// FIXTURES 是 2026-12-10 用原版 setText(text, 0, 0, height, options) 跑出的 <path d> 与宽度，原样抄下（CI 上没有原版文件）。
// 本机有原版（同组织仓库在 ../../../../../xartlab/design-pipeline，或环境变量 LETTERING_CJS 指过去）时，另把全部字形 × 四种参数扫一遍。
import { existsSync } from 'node:fs'
import { createRequire } from 'node:module'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vite-plus/test'
import {
  DEFAULTS,
  GLYPHS,
  KERN,
  PARAM_RANGES,
  missingGlyphs,
  resolveParams,
  setText,
  type SetTextOptions,
} from './lettering-engine.ts'

type Fixture = {
  text: string
  height: number
  options: SetTextOptions
  width: number
  visibleWidth: number
  paths: { d: string; rule: string }[]
}

const FIXTURES: Fixture[] = [
  {
    text: '//',
    height: 10,
    options: {},
    width: 9.4,
    visibleWidth: 9.4,
    paths: [
      {
        d: 'M2.48,-0.15 L0.55,9.82 L2.22,10.15 L4.15,0.18 Z',
        rule: 'nonzero',
      },
      {
        d: 'M7.18,-0.15 L5.25,9.82 L6.92,10.15 L8.85,0.18 Z',
        rule: 'nonzero',
      },
    ],
  },
  {
    text: 'K-03',
    height: 12,
    options: {},
    width: 31.992,
    visibleWidth: 31.992,
    paths: [
      {
        d: 'M0.84,0.00 L0.84,12.00 L2.88,12.00 L2.88,0.00 Z',
        rule: 'nonzero',
      },
      {
        d: 'M6.65,-0.37 L3.44,5.18 L0.84,5.18 L0.84,7.22 L4.62,7.22 L8.41,0.65 Z',
        rule: 'nonzero',
      },
      {
        d: 'M2.62,5.88 L6.70,12.39 L8.43,11.30 L4.35,4.79 Z',
        rule: 'nonzero',
      },
      {
        d: 'M10.20,7.22 L14.16,7.22 L14.16,5.18 L10.20,5.18 Z',
        rule: 'nonzero',
      },
      {
        d: 'M19.90,2.47 L17.20,8.72 L19.08,9.53 L21.77,3.28 Z',
        rule: 'nonzero',
      },
      {
        d: 'M18.36,2.64 L18.96,2.04 L20.62,2.04 L20.62,9.36 L20.01,9.96 L18.36,9.96 Z M16.32,1.80 L18.12,0.00 L22.66,0.00 L22.66,10.20 L20.86,12.00 L16.32,12.00 Z',
        rule: 'evenodd',
      },
      {
        d: 'M24.82,2.04 L29.11,2.04 L29.11,9.36 L28.51,9.96 L24.82,9.96 L24.82,12.00 L29.35,12.00 L31.15,10.20 L31.15,0.00 L24.82,0.00 Z',
        rule: 'nonzero',
      },
      {
        d: 'M26.10,7.02 L31.15,7.02 L31.15,4.98 L26.10,4.98 Z',
        rule: 'nonzero',
      },
    ],
  },
  {
    text: '[ ]',
    height: 16,
    options: {
      chamfer_mode: 'all',
    },
    width: 20.128000000000004,
    visibleWidth: 20.128000000000004,
    paths: [
      {
        d: 'M6.02,0.00 L2.90,0.00 L1.12,1.78 L1.12,14.22 L2.90,16.00 L6.02,16.00 L6.02,13.28 L4.02,13.28 L3.84,13.10 L3.84,2.90 L4.02,2.72 L6.02,2.72 Z',
        rule: 'nonzero',
      },
      {
        d: 'M14.11,2.72 L16.11,2.72 L16.29,2.90 L16.29,13.10 L16.11,13.28 L14.11,13.28 L14.11,16.00 L17.23,16.00 L19.01,14.22 L19.01,1.78 L17.23,0.00 L14.11,0.00 Z',
        rule: 'nonzero',
      },
    ],
  },
  {
    text: 'Q0,',
    height: 20,
    options: {
      width: 0.44,
      stencil: 0.07,
      stroke: 0.15,
    },
    width: 31.944000000000006,
    visibleWidth: 31.944000000000006,
    paths: [
      {
        d: 'M4.30,12.94 L7.90,21.48 L10.66,20.32 L7.06,11.78 Z',
        rule: 'nonzero',
      },
      {
        d: 'M6.50,3.00 L7.20,3.00 L7.20,16.37 L6.57,17.00 L5.34,17.00 L5.34,20.00 L7.81,20.00 L10.20,17.61 L10.20,0.00 L6.50,0.00 Z',
        rule: 'nonzero',
      },
      {
        d: 'M3.94,17.00 L4.40,17.00 L4.40,3.11 L4.51,3.00 L5.10,3.00 L5.10,0.00 L3.27,0.00 L1.40,1.87 L1.40,20.00 L3.94,20.00 Z',
        rule: 'nonzero',
      },
      {
        d: 'M18.37,3.00 L18.54,3.00 L18.54,17.13 L18.67,17.00 L18.37,17.00 L18.37,20.00 L19.91,20.00 L21.54,18.37 L21.54,0.00 L18.37,0.00 Z',
        rule: 'nonzero',
      },
      {
        d: 'M16.97,17.00 L16.80,17.00 L16.80,2.87 L16.67,3.00 L16.97,3.00 L16.97,0.00 L15.43,0.00 L13.80,1.63 L13.80,20.00 L16.97,20.00 Z',
        rule: 'nonzero',
      },
      {
        d: 'M27.06,14.28 L27.06,17.99 L25.14,20.46 L27.51,22.30 L30.06,19.01 L30.06,14.28 Z',
        rule: 'nonzero',
      },
    ],
  },
  {
    text: 'LT.',
    height: 14,
    options: {
      slant: 0.2,
      tracking: 180,
      chamfer: 0,
    },
    width: 27.160000000000007,
    visibleWidth: 27.160000000000007,
    paths: [
      {
        d: 'M3.78,0.00 L0.98,14.00 L8.12,14.00 L8.60,11.62 L3.84,11.62 L6.16,0.00 Z',
        rule: 'nonzero',
      },
      {
        d: 'M14.08,2.38 L22.48,2.38 L22.96,0.00 L14.56,0.00 Z',
        rule: 'nonzero',
      },
      {
        d: 'M17.57,0.00 L14.77,14.00 L17.15,14.00 L19.95,0.00 Z',
        rule: 'nonzero',
      },
      {
        d: 'M24.51,10.46 L23.80,14.00 L26.18,14.00 L26.89,10.46 Z',
        rule: 'nonzero',
      },
    ],
  },
]

describe('lettering：与原版逐字一致', () => {
  for (const fx of FIXTURES)
    it(`${fx.text} @${fx.height} ${JSON.stringify(fx.options)}`, () => {
      const out = setText(fx.text, fx.height, fx.options)
      expect(out.paths).toEqual(fx.paths)
      expect(out.width).toBe(fx.width)
      expect(out.visibleWidth).toBe(fx.visibleWidth)
    })

  const original =
    process.env.LETTERING_CJS ??
    resolve(import.meta.dirname, '../../../../../xartlab/design-pipeline/skill/tools/template-bank/lettering.cjs')
  it.skipIf(!existsSync(original))('本机有原版：全部字形 × 四种参数 × 三种对齐逐字一致', () => {
    const L = createRequire(import.meta.url)(original)
    const variants: SetTextOptions[] = [
      {},
      { width: 0.44, stencil: 0.07, stroke: 0.15 },
      { width: 0.8, chamfer_mode: 'all', chamfer: 0.14 },
      { chamfer: 0, stroke: 0.1, tracking: 180, slant: -0.3 },
    ]
    const rows = ['ABCDEFGHIJKLM', 'NOPQRSTUVWXYZ', '0123456789', '//[ ]+-.:#%!?<>|_', ',;"&€\'\\ lt ta']
    for (const options of variants)
      for (const row of rows)
        for (const anchor of ['start', 'middle', 'end'] as const) {
          const theirs = L.setText(row, 17, 3, 56, { ...options, anchor, trimStart: true })
          const ours = setText(row, 56, { ...options, anchor, trimStart: true, x: 17 })
          const d = [...theirs.svg.matchAll(/<path d="([^"]*)" fill-rule="(\w+)"/g)].map((m: string[]) => ({
            d: m[1],
            rule: m[2],
          }))
          expect(ours.paths).toEqual(d)
          expect(ours.width).toBe(theirs.width)
          expect(ours.visibleWidth).toBe(theirs.visibleWidth)
          expect(ours.left).toBe(theirs.left)
          expect(theirs.svg).toContain(`translate(${ours.offsetX.toFixed(2).replace(/^-0\.00$/, '0.00')},3.00)`)
        }
    expect(GLYPHS).toEqual(L.GLYPHS)
    expect([...KERN]).toEqual([...L.KERN])
    expect(DEFAULTS).toEqual(L.DEFAULTS)
    expect(PARAM_RANGES).toEqual(L.PARAM_RANGES)
  })
})

describe('lettering：参数与边界', () => {
  it('空串宽 0、没有 path', () => {
    expect(setText('', 12)).toMatchObject({ paths: [], width: 0, visibleWidth: 0 })
  })
  it('未知参数、越界的数抛错（与原版同一句话）', () => {
    expect(() => resolveParams({ weight: 1 } as never)).toThrow(/unknown lettering parameter weight/)
    expect(() => resolveParams({ stroke: 0.9 })).toThrow('lettering stroke must be a number in [0.05, 0.5], got 0.9')
    expect(() => resolveParams({ chamfer_mode: 'round' as never })).toThrow(/chamfer_mode must be one of/)
  })
  it('missingGlyphs：小写当大写画，中文与 emoji 画不出', () => {
    expect(missingGlyphs('k-03 //')).toEqual([])
    expect(missingGlyphs('运行 K-03 运')).toEqual(['运', '行'])
  })
})
