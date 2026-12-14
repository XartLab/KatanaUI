// SPDX-License-Identifier: MIT
// 换主题不闪（#460）：带 2 秒过渡的件，换主题后的下一帧，计算色已经是新主题的值；不装监听时下一帧还是旧颜色（对照，证明这条检查会红）。
import { afterEach, describe, expect, test } from 'vite-plus/test'
import { installThemeRestyle, RESTYLING } from '../src/index.ts'
import '@katana-ui/tokens/tokens.css'
import '../src/ui.css'

const frame = () => new Promise<void>((resolve) => requestAnimationFrame(() => resolve()))
const root = document.documentElement

function swatch() {
  const el = document.createElement('div')
  el.style.cssText =
    'width:20px;height:20px;background:var(--k-container-primary-background);transition:background-color 2s linear'
  document.body.append(el)
  return el
}

async function colors(el: HTMLElement) {
  root.removeAttribute('data-theme')
  await frame()
  await frame()
  const before = getComputedStyle(el).backgroundColor
  root.setAttribute('data-theme', 'console')
  await frame()
  const next = getComputedStyle(el).backgroundColor
  return { before, next }
}

/** 目标色：不带过渡的同一个件在 console 主题下的颜色。 */
function target() {
  const el = document.createElement('div')
  el.style.cssText = 'background:var(--k-container-primary-background)'
  document.body.append(el)
  const prev = root.getAttribute('data-theme')
  root.setAttribute('data-theme', 'console')
  const color = getComputedStyle(el).backgroundColor
  if (prev === null) root.removeAttribute('data-theme')
  else root.setAttribute('data-theme', prev)
  el.remove()
  return color
}

describe('换主题不闪', () => {
  let uninstall = () => {}
  afterEach(() => {
    uninstall()
    root.removeAttribute('data-theme')
    document.body.replaceChildren()
  })

  test('两套主题的这个颜色确实不同（不然下面两条测不出东西）', async () => {
    const el = swatch()
    const { before } = await colors(el)
    expect(before).not.toBe(target())
  })

  test('装了监听：换主题后的下一帧就是新主题的颜色', async () => {
    uninstall = installThemeRestyle()
    const el = swatch()
    const { next } = await colors(el)
    expect(next).toBe(target())
  })

  test('对照：不装监听，下一帧还是旧颜色、要过 2 秒才渐变过去', async () => {
    const el = swatch()
    const { next } = await colors(el)
    expect(next).not.toBe(target())
  })

  test('过两帧撤掉标记，之后的变化照常有过渡', async () => {
    uninstall = installThemeRestyle()
    swatch()
    root.setAttribute('data-theme', 'console')
    await frame()
    expect(root.hasAttribute(RESTYLING)).toBe(true)
    await frame()
    await frame()
    expect(root.hasAttribute(RESTYLING)).toBe(false)
  })
})
