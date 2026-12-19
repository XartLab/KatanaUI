# ThemeCard 题材卡

一排题材卡：每张卡是一个题材（序号、题材名、几只涨停、最高几板、成交额、催化、成员）。点卡头选中这张卡，卡描边变亮；再点一次取消。成交额下面有一根条，最大的那张画满，别的按比例；成员给了分时就多一列迷你线。

## Sub-features

- `theme-pick` 点卡头：这张卡变成选中（描边、底色变），别的卡取消；再点一次取消选中。
- `theme-amount` 成交额条：这一排里成交额最大的那张画满，别的按比例，没有成交额的写「成交 —」、条是空的。
- `theme-spark` 成员分时：给了分时的成员行有迷你线，没给的那一格写「—」。
- `theme-member-roving` 无点击操作的成员行（最坏情况那张窄卡：000099、000098）整块只占一个 Tab 站：当前行 `tabindex=0`、其余 `-1`；↑ ↓ 走行，Home / End 到头尾，到头不环绕；Tab 离开再 Shift+Tab / Tab 回来，落在上次聚焦的那行。带 `onSelectMember` 的成员行（上面四张卡）仍是 `<button>`，每行一个 Tab 站，Enter 回显代码，行为不变。
- `theme-catalyst-link` 催化来源链接常驻（#452）：催化给了 `source` 与 `href`，催化行旁就有来源名链接（`[data-slot="theme-catalyst-link"]`，新标签页打开，`rel="noreferrer noopener"`），不靠悬停：包围盒非空、Tab 能直接停上去、点（或触屏点）就打开 `href`；悬停卡里的来源也是指向同一 `href` 的链接。只给 `source` 不给 `href` 时没有链接，来源名进读屏（sr-only）。
- 甲首板 3 家、炸板 1 家。悬停或键盘聚焦第一行，详情含末封 10:12、开板 2 次、封单额 1.56亿与原因。Enter 后回显 000001。窄卡普通行聚焦也能读到停牌原因。

## How to get to it (user POV)

- 文档站左侧目录「A 股件 → ThemeCard 题材卡」，地址 `#/theme-card`。
- 演示在 `[data-testid="theme-cards"]` 里：四张卡 `示例题材甲 / 乙 / 丙 / 丁`，打开时选中的是甲。

## Driving it with kui.mjs

前置：`$KUI doctor` 全 OK。只看 `getByTestId('theme-cards')`；卡是 `[data-slot="theme-card"]`，卡头按钮是 `[data-slot="theme-pick"]`。

- **默认。** 打开页。四个卡头按钮；`[data-selected]` 的卡只有一张，`data-key="t1"`。
- **点选。** 点第二张的卡头（`locator('[data-slot=theme-pick]').nth(1).click()`）。`[data-selected]` 落在 `data-key="t2"`，四个按钮的 `aria-pressed` 依次是 `false / true / false / false`。
- **取消。** 再点同一个卡头。页上没有 `[data-selected]` 的卡。
- **成交额条。** 读三根 `.k-theme-amount-fill` 的宽：甲最宽，乙约是甲的四分之一，丙是 0（2026-11-30 在 1280 宽的视口实测 110 / 30 / 0 像素，对应 140.83 亿 / 36.10 亿 / 无）。
- **分时。** 甲的成员行里有两条 `svg.k-theme-spark`，其余三格是「—」。
- **成员行 Tab 站（窄卡）。** `locator('[data-code="000099"] .k-theme-row').focus()`：详情写「停牌，暂无封板数据」；000098 的行是 `tabindex="-1"`。按 ↓：焦点到 000098，它变 `tabindex="0"`、000099 变 `-1`。Home 回 000099，End 回 000098。Shift+Tab 离开后再按 Tab：焦点回到 000098。上面四张卡里 `li button[tabindex="-1"]` 为 0 个（按钮分支没改）。`e2e/recap.spec.ts` 的「题材卡」一条守着这几步。
- **来源链接（#452）。** `#/theme-card` 的示例催化只给了 `source` 没给 `href`，页上看不到链接（这是对照：`[data-slot="theme-catalyst-link"]` 数为 0）。带链接的情形照 `browser/cn-first-screen.browser.test.tsx`「题材卡的来源链接」的挂法（`catalyst: { text, source, href }`）：链接的 `getBoundingClientRect()` 宽高 > 0；从催化行（`[data-slot="theme-catalyst"]`，`tabIndex=0`）按一次 Tab，`document.activeElement` 就是这个链接（中间不用先打开悬停卡）；点击触发新标签页打开 `href`（Playwright 里等 `context.waitForEvent('page')`，地址等于 `href`）。
- **证据。** 还没有 `$KUI drive theme-card` 这条流程：2026-11-30 是直接用 Playwright 照上面几步走的（PR #278 正文记了读数）。要留截图与 ARIA 快照得先把流程加进 `kui.mjs`。

## Gotchas

- 选中有 120ms 的颜色过渡：读边色、底色要等它停下；读 `data-selected`、`aria-pressed` 不用等。
- 鼠标停在卡头上题材名有下划线，截图前把鼠标移开，不然会被当成样式变了。
- 成交额条的宽跟卡宽走，卡宽跟视口走：比的是比例，不是像素。

## 读屏（#473）

- `theme-member-name` 不可点的成员行（`.k-theme-row`，`role="group"`）有可读名称「简称 · 首封时刻」，时刻取不到写「—」：窄卡那行读「*ST示例超长中文证券股份有限公司 · —」。首末封、开板、封单额与原因在 `aria-description` 里。带 `onSelectMember` 的成员行仍是按钮，名称就是按钮里的字。
- 驱动：`locator('.k-theme-row[role="group"]')` 逐个读 `aria-label`，每个都非空且是「名 · 时刻」。浏览器单测 `browser/cn-recap-a11y.browser.test.tsx` 守着非空名称与 axe 结构几条。2026-12-15 在文档站实测。
