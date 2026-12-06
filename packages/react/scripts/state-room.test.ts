// SPDX-License-Identifier: MIT
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { chromium, type Browser } from 'playwright'
// @ts-expect-error 纯 JS 脚本，没有类型声明
import { compareStates, measureStates } from './state-room.mjs'

describe('compareStates', () => {
  it('宽高一致算过，差超容差报出是哪个状态哪个轴', () => {
    const a = [{ label: 't', width: 80, height: 28 }]
    expect(compareStates({ off: a, on: a }).ok).toBe(true)
    const r = compareStates({ off: a, on: [{ label: 't', width: 81.13, height: 28 }] })
    expect(r.ok).toBe(false)
    expect(r.problems[0]).toMatchObject({ state: 'on', axis: 'width', delta: 1.13 })
  })
  it('元素数变了也算位移', () => {
    expect(compareStates({ a: [], b: [{ width: 1, height: 1 }] }).ok).toBe(false)
  })
})

// 能失败才算数：同一个页签，旧写法（只改字重）必须红，占位写法必须绿。浏览器起不来（沙箱没装）就跳过，不假绿。
let browser: Browser | undefined
beforeAll(async () => {
  try {
    browser = await chromium.launch({ executablePath: process.env.PW_CHROME || undefined })
  } catch {
    browser = undefined
  }
})
afterAll(() => browser?.close())

const fixture = (stable: boolean) => `<style>
 body{font:13px sans-serif}
 .t{display:inline-flex;padding:0 8px;border:0;background:none;font:inherit}
 .t[data-state=active]{font-weight:700}
 .w{display:inline-flex;flex-direction:column}
 .w::after{content:attr(data-label);display:block;height:0;overflow:hidden;visibility:hidden;font-weight:700}
</style><button class="t" data-state="inactive">${stable ? '<span class="w" data-label="Positions">Positions</span>' : 'Positions'}</button>`
const states = {
  inactive: (p: any) => p.evaluate(() => document.querySelector('.t')!.setAttribute('data-state', 'inactive')),
  active: (p: any) => p.evaluate(() => document.querySelector('.t')!.setAttribute('data-state', 'active')),
}

describe('measureStates（真实浏览器）', () => {
  it('只改字重的页签量出位移（会红）', async (ctx) => {
    if (!browser) return ctx.skip()
    const page = await browser.newPage()
    await page.setContent(fixture(false))
    const r = await measureStates(page, { targets: ['.t'], states })
    expect(r.ok).toBe(false)
  })
  it('按粗体占位的页签宽度不变（会绿）', async (ctx) => {
    if (!browser) return ctx.skip()
    const page = await browser.newPage()
    await page.setContent(fixture(true))
    const r = await measureStates(page, { targets: ['.t'], states })
    expect(r.ok).toBe(true)
  })
})
