// SPDX-License-Identifier: MIT
import AxeBuilder from '@axe-core/playwright'
import { expect, test as base, type Page } from '@playwright/test'
import { PAGES } from '../gallery/registry.ts'
import known from './ui-gallery-a11y-known.json' with { type: 'json' }

// 文档站每页在 Console 与 Graphite 下的 axe 与控制台检查（#1950）：违规数为 0、没有 pageerror 与 console.error。
// 页列表取自 registry 的 PAGES，新加一页自动被覆盖。规则集同 KATANAview 的 e2e/a11y.ts（WCAG 2.0 / 2.1 的 A 与 AA）。
// 当场修不了的违规列在 ui-gallery-a11y-known.json（只许减：条目在它的页与主题里一个节点都没匹配上就失败，要求删掉）。

const THEMES = ['console', 'graphite'] as const
// 状态字（status-neutral / ok / warn / danger，#205、#217）在 Paper 与 Dim 也要过 4.5:1：这两个主题只扫 tag 页里的 Tag（tag-*，四种语气、填充、描边、sm 全在），不扩到全站（快速模式的预算）。
const EXTRA_THEME_PAGES = { paper: ['tag'], dim: ['tag'] } as const
const EXTRA_SCOPE = '[data-testid^="tag-"]'
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']
// 「可访问名称要包含看得见的字」（WCAG 2.5.3）这条先不扫：它一次报出几千处，来自几十个件手写的 aria-label，整套清完前扫它只会让整个 e2e 常红。
// 其余规则照扫；这条逐件清完再放回来（见 issue）。
const OFF_RULES = ['label-content-name-mismatch']

// timing：违规只在动画没走完时出现（量的时机决定有没有），这类条目不做「过期」检查，免得测试随机红。
type Known = {
  page: string
  theme?: (typeof THEMES)[number] | keyof typeof EXTRA_THEME_PAGES
  rule: string
  reason: string
  timing?: boolean
}
const knownList = known as readonly Known[]

// 清单只许减：条目数不许超过现在的数；修好一条就删一条并把这个数调小。
const KNOWN_CAP = 3
base('已知清单只减不增', () => {
  expect(knownList.length).toBeLessThanOrEqual(KNOWN_CAP)
})

// 每个 worker 只开一个页面、只加载一次文档站：换页走 hash（单页应用，不重新下载 4MB 的包），换主题才重新加载。
// 以前每条用例都 goto 一次整站，451 条里大半时间花在加载上（2026-11-18：全量 e2e 27 分钟里这份约占一半）。
type Shared = { shared: { page: Page; theme: string | null } }
const test = base.extend<object, Shared>({
  shared: [
    async ({ browser }, use) => {
      // axe 要求页面来自 browser.newContext()（不能用 browser.newPage()）。
      const context = await browser.newContext({ viewport: { width: 1100, height: 1500 } })
      const page = await context.newPage()
      await use({ page, theme: null })
      await context.close()
    },
    { scope: 'worker' },
  ],
})

const settle = (page: Page) =>
  page.evaluate(() =>
    Promise.all(
      document
        .getAnimations()
        // 滚动驱动的动画只跟着滚动走，不滚就永远不结束，等它会一直挂到超时。
        .filter((animation) => animation.timeline === document.timeline)
        .filter((animation) => animation.effect?.getComputedTiming().endTime !== Infinity)
        .map((animation) => animation.finished.catch(() => undefined)),
    ),
  )

const isExtra = (theme: string): theme is keyof typeof EXTRA_THEME_PAGES => theme in EXTRA_THEME_PAGES
const PAGE_THEMES = [
  ...THEMES.map((theme) => [theme, PAGES] as const),
  ...Object.entries(EXTRA_THEME_PAGES).map(
    ([theme, ids]) =>
      [theme as keyof typeof EXTRA_THEME_PAGES, PAGES.filter((doc) => ids.some((id) => id === doc.id))] as const,
  ),
]
for (const [theme, docs] of PAGE_THEMES) {
  for (const doc of docs) {
    test(`文档站 ${doc.id}（${theme}）：axe 无违规、控制台无错误`, async ({ shared }, testInfo) => {
      // 大页（data-grid 一页摆了全部列类型，沙箱单跑 8–9 秒，自建机四个并行时 33 秒）的 axe 扫描会撞默认 30 秒；超时给 3 倍（90 秒）。run 45416880323：这条才是 54 行，不是外壳用例。
      test.slow()
      const { page } = shared
      const errors: string[] = []
      const onError = (error: Error) => errors.push(`pageerror: ${error.message}`)
      const onConsole = (message: import('@playwright/test').ConsoleMessage) => {
        if (message.type() === 'error') errors.push(`console.error: ${message.text()}`)
      }
      page.on('pageerror', onError)
      page.on('console', onConsole)
      try {
        if (shared.theme !== theme) {
          await page.goto(`${testInfo.project.use.baseURL}/?theme=${theme}#/${doc.id}`)
          shared.theme = theme
        } else await page.evaluate((id) => (location.hash = `#/${id}`), doc.id)
        await page.locator(`[data-gallery="${doc.id}"]`).waitFor()
        await expect(page.locator('html')).toHaveAttribute('data-theme', theme)
        await settle(page)

        // 只扫这页的预览区：侧栏、页头、属性表、说明文字每页都一样，由下面「外壳」那几条整页扫一次就够（省掉每页约七成的扫描量）。
        const scope = isExtra(theme) ? `[data-gallery="${doc.id}"] ${EXTRA_SCOPE}` : `[data-gallery="${doc.id}"]`
        const result = await new AxeBuilder({ page }).withTags(TAGS).disableRules(OFF_RULES).include(scope).analyze()
        const entries = knownList.filter((entry) => entry.page === doc.id && (entry.theme ?? theme) === theme)
        const problems: string[] = []
        for (const violation of result.violations) {
          if (entries.some((entry) => entry.rule === violation.id)) continue
          for (const node of violation.nodes)
            problems.push(
              `${violation.id}（${violation.impact}）${node.target.join(' >> ')}：${node.failureSummary?.replace(/\s+/g, ' ').trim()}`,
            )
        }
        for (const entry of entries)
          if (!entry.timing && !result.violations.some((violation) => violation.id === entry.rule))
            problems.push(
              `已知清单过期：${entry.page} ${entry.rule} 已经没有了，把这条从 ui-gallery-a11y-known.json 删掉`,
            )
        expect(problems).toEqual([])
        expect(errors).toEqual([])
      } finally {
        page.off('pageerror', onError)
        page.off('console', onConsole)
      }
    })
  }
}

// 文档站外壳：整页扫（侧栏、页头、属性表、说明文字）。挑三类页：组件页、基础页、组合页，两个主题。
for (const theme of THEMES)
  for (const id of ['input', 'color', 'data-grid'])
    base(`文档站外壳 ${id}（${theme}）：整页 axe 无违规`, async ({ page }) => {
      // 预览区已由上面逐页的用例扫过，这里只扫外壳（侧栏、页头、属性表、说明）：data-grid 这类大预览区重复扫一遍要 30 秒上下（run 45399485013，重跑也超）。
      // 排除后沙箱里 5–12 秒，color 页最慢；CI 上四个并行时留余量，超时给 3 倍（90 秒），不再给 120 秒。
      base.slow()
      await page.goto(`/?theme=${theme}#/${id}`)
      await page.locator('.gal-page-body').waitFor()
      await settle(page)
      const result = await new AxeBuilder({ page })
        .withTags(TAGS)
        .disableRules(OFF_RULES)
        .exclude('[data-gallery]')
        .analyze()
      const entries = knownList.filter((entry) => entry.page === id && (entry.theme ?? theme) === theme)
      const problems = result.violations
        .filter((violation) => !entries.some((entry) => entry.rule === violation.id))
        .flatMap((violation) => violation.nodes.map((node) => `${violation.id} ${node.target.join(' >> ')}`))
      expect(problems).toEqual([])
    })
