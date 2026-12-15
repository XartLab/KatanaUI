// SPDX-License-Identifier: MIT
// 换主题不闪（#460）：带 2 秒过渡的件，换主题后的下一帧，计算色已经是新主题的值；不装监听时下一帧还是旧颜色（对照，证明这条检查会红）。
import { afterEach, describe, expect, test } from 'vite-plus/test'
import { installThemeRestyle, RESTYLING } from '../src/index.ts'
import '@katana-ui/tokens/tokens.css'
import '../src/ui.css'

const frame = () => new Promise<void>((resolve) => requestAnimationFrame(() => resolve()))
const root = document.documentElement
/** 同步读一次样式，逼浏览器当场算样式（下拉收起、框架量布局时就是这样）。 */
const readStyle = (el: Element) => getComputedStyle(el).backgroundColor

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

  // 文档站页头的主题下拉实测（#467 验收）：换主题与监听回调之间有人同步读了样式（下拉收起、框架量布局），
  // 过渡在回调之前就按旧时长起了，光把时长改 0 停不下它。
  test('换主题后同一任务里有人读了样式，下一帧照样是新主题的颜色', async () => {
    uninstall = installThemeRestyle()
    const el = swatch()
    root.removeAttribute('data-theme')
    await frame()
    await frame()
    root.setAttribute('data-theme', 'console')
    // 同步读一次：监听回调还没跑，过渡在这一刻按旧时长起了（修之前下一帧停在旧色附近）
    readStyle(el)
    await frame()
    expect(getComputedStyle(el).backgroundColor).toBe(target())
  })

  test('关键帧动画不受影响：换主题前后同一个动画一直在跑', async () => {
    uninstall = installThemeRestyle()
    const style = document.createElement('style')
    style.textContent = '@keyframes k-test-spin { to { rotate: 1turn } }'
    document.body.append(style)
    const el = swatch()
    el.style.animation = 'k-test-spin 1s linear infinite'
    const [spin] = el.getAnimations()
    expect(spin).toBeInstanceOf(CSSAnimation)
    await frame()
    root.setAttribute('data-theme', 'console')
    readStyle(el)
    const t0 = Number(spin!.currentTime)
    await frame()
    await frame()
    expect(spin!.playState).toBe('running')
    expect(el.getAnimations().filter((a) => a instanceof CSSAnimation)).toEqual([spin])
    expect(Number(spin!.currentTime)).toBeGreaterThan(t0)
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
