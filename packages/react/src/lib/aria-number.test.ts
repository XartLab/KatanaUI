// SPDX-License-Identifier: MIT
import { describe, expect, it } from 'vite-plus/test'
import { ariaNumber, setAriaNumber } from './aria-number.ts'

/** axe-core 4.14 校验 decimal 类型 ARIA 属性的正则（validate-attr-value 的 'decimal' 分支）。 */
const AXE_DECIMAL = /^[-+]?([0-9]*)\.?([0-9]*)$/
const valid = (text: string): boolean => {
  const m = text.match(AXE_DECIMAL)
  return !!(m && (m[1] || m[2]))
}

describe('ariaNumber（#506）', () => {
  it('非有限值与缺值返回 undefined，属性不渲染', () => {
    for (const bad of [Number.NaN, Infinity, -Infinity, null, undefined]) expect(ariaNumber(bad)).toBeUndefined()
  })

  it('极小、极大值不出指数：浮点残差写 0，1e21 全写十进制', () => {
    expect(String(ariaNumber(1e-17))).toBe('0')
    expect(String(ariaNumber(2.7755575615628914e-17))).toBe('0')
    expect(String(ariaNumber(-1e-17))).toBe('0')
    expect(String(ariaNumber(1e21))).toBe('1000000000000000000000')
    expect(String(ariaNumber(-1e21))).toBe('-1000000000000000000000')
    expect(String(ariaNumber(1.5e25))).not.toContain('e')
  })

  it('-0 写成 0，不带负号', () => {
    expect(String(ariaNumber(-0))).toBe('0')
  })

  it('8 位小数的币价原样报出；超过 10 位小数的部分舍掉', () => {
    expect(String(ariaNumber(0.00000123))).toBe('0.00000123')
    expect(String(ariaNumber(1e-8))).toBe('0.00000001')
    expect(String(ariaNumber(1e-7))).toBe('0.0000001')
    expect(String(ariaNumber(1.23456789012345))).toBe('1.2345678901')
  })

  it('有效数字最多 15 位，去掉二进制换算噪声', () => {
    expect(String(ariaNumber(0.1 + 0.2))).toBe('0.3')
    expect(String(ariaNumber(12345678.123456789))).toBe('12345678.1234568')
  })

  it('平常的数照写：整数、负数、Meter 的 6 位小数', () => {
    expect(String(ariaNumber(0))).toBe('0')
    expect(String(ariaNumber(42))).toBe('42')
    expect(String(ariaNumber(-1))).toBe('-1')
    expect(String(ariaNumber(12.345678))).toBe('12.345678')
    expect(String(ariaNumber(-0.25))).toBe('-0.25')
  })

  it('一批刁钻值写出来都过 axe 的 decimal 校验', () => {
    const values = [
      1e-17,
      -1e-17,
      1e21,
      -1e21,
      1.7976931348623157e308,
      Number.MIN_VALUE,
      -0,
      0.1 + 0.2,
      5e-324,
      1e-6,
      123.456,
    ]
    for (const v of values) expect(valid(String(ariaNumber(v))), String(v)).toBe(true)
    // 对照：不经 ariaNumber 直接 String 的写法会被 axe 判无效。
    expect(valid(String(1e-17))).toBe(false)
    expect(valid(String(1e21))).toBe(false)
    expect(valid(String(Number.NaN))).toBe(false)
  })
})

describe('setAriaNumber', () => {
  it('有数写十进制，没数移除属性', () => {
    const attrs = new Map<string, string>()
    const el = {
      setAttribute: (k: string, v: string) => void attrs.set(k, v),
      removeAttribute: (k: string) => void attrs.delete(k),
    } as unknown as Element
    setAriaNumber(el, 'aria-valuenow', 1e21)
    expect(attrs.get('aria-valuenow')).toBe('1000000000000000000000')
    setAriaNumber(el, 'aria-valuenow', Number.NaN)
    expect(attrs.has('aria-valuenow')).toBe(false)
  })
})
