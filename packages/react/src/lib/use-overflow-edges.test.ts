// SPDX-License-Identifier: MIT
import { describe, expect, it } from 'vite-plus/test'
import { overflowEdges } from './use-overflow-edges.ts'

describe('overflowEdges', () => {
  it('没溢出两侧都不截；在起点只截尾；在中间两侧都截；到头只截头', () => {
    const h = { top: false, bottom: false }
    expect(overflowEdges(0, 300, 300)).toEqual({ start: false, end: false, ...h })
    expect(overflowEdges(0, 300, 500)).toEqual({ start: false, end: true, ...h })
    expect(overflowEdges(100, 300, 500)).toEqual({ start: true, end: true, ...h })
    expect(overflowEdges(200, 300, 500)).toEqual({ start: true, end: false, ...h })
  })

  it('一像素以内算到头（缩放下 scrollLeft 是小数）；从右往左排的负 scrollLeft 按绝对值', () => {
    expect(overflowEdges(0.6, 300, 500)).toMatchObject({ start: false, end: true })
    expect(overflowEdges(199.4, 300, 500)).toMatchObject({ start: true, end: false })
    expect(overflowEdges(-100, 300, 500)).toMatchObject({ start: true, end: true })
  })

  it('竖向同理（#486 窄档筛选条最多两行、竖着滚）：在顶只截底，中间两头都截，到底只截顶', () => {
    expect(overflowEdges(0, 200, 200, 0, 44, 44)).toMatchObject({ top: false, bottom: false })
    expect(overflowEdges(0, 200, 200, 0, 44, 120)).toMatchObject({ top: false, bottom: true })
    expect(overflowEdges(0, 200, 200, 30, 44, 120)).toMatchObject({ top: true, bottom: true })
    expect(overflowEdges(0, 200, 200, 76, 44, 120)).toMatchObject({ top: true, bottom: false })
  })
})
