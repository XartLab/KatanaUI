# HUD 族 A 半边（#376）

Lettering、HudTitle、SourceLine、Slogan 四页，加 SideNav 页上的 rail 变体：「终末地左线终端」日常 HUD 的几何字、右对齐页头、来源 / 过期行、宽字距标语、左线导航。
只有 rail 有交互（点项换当前项、键盘与默认变体相同）；其余四件看画出来的样子、读屏名与几何。四个新页要主会话把 `gallery/hud-pages.ts` 并进 registry 后才在目录里出现。

## Sub-features

- `rail-current` rail 当前项：`aria-current="page"`，强调色实块，左缘 = 导航左缘，右端 45° 尖角，字是深色。
- `rail-switch` 点另一项：`aria-current` 换过去，新项贴左缘成实块，旧项没有底。
- `rail-keyboard` Tab 走到各项，焦点环可见（当前项上是深色环），Enter 打开链接。
- `rail-code` 代号（K-01…）在标签前；同组没有代号的项留同宽空位，标签对齐。
- `title-right` HudTitle：`//` 页名、[ 标题 ]、meta 三行右缘贴容器右缘；超长标题换行仍右对齐，] 在最后一行末尾。
- `title-a11y` 标题是 h1（演示的最坏情况是 h2），读屏名不含括号；`//` aria-hidden。
- `lettering-img` Lettering 的 svg：role=img、aria-label 是原文；「运行中心 K-03」回退成文字，控制台警告一次。
- `source-stale` SourceLine：过期段是 role=status，「过期 · 时:分:秒 · 源」，只有灯是琥珀色，字是正文色。
- `slogan-deco` Slogan：aria-hidden、data-deco，一行，放不下截掉。

## How to get to it (user POV)

- 「布局与导航 → SideNav 侧栏导航」`#/side-nav`：预览里第二个导航（读屏名 Desk）是 rail，第三个（Desk (worst case)）是最坏情况。
- 「读数与状态 → Lettering 几何工业字」`#/lettering`、「SourceLine 来源行」`#/source-line`。
- 「布局与导航 → HudTitle HUD 页头」`#/hud-title`、「Slogan 宽字距标语」`#/slogan`。

## Driving it with kui.mjs

前置：`$KUI doctor` 全 OK，四个新页已登记。还没有流程文件（`flows/hud.mjs` 待写），先用 `$KUI shot <页 id>` 留截图与 ARIA 快照，交互照下面手走。

- 打开 `#/side-nav` → 收到 `getByRole('navigation', { name: 'Desk' })` → 当前项是 Run center（`aria-current="page"`），它的 `getBoundingClientRect().left` 等于导航的 left。
- 点 Positions → `aria-current` 换到 Positions，Run center 的计算底色落到 `rgba(0, 0, 0, 0)`。
- Tab 到当前项 → 焦点环颜色是深色（不是强调色）。
- 打开 `#/hud-title` → 第一块的 `[data-slot="hud-title-close"]` 右缘与容器右缘差 ≤ 1px；ARIA 快照里 heading 名是「Run center」。
- 打开 `#/source-line` → 第二行有 `role=status`，文字「Stale · 14:26:40 · L2-B」。
- 证据：每页一张截图 + ARIA 快照；几何另有 `browser/state-geometry.browser.test.tsx`「HUD 族」三条。

## Gotchas

- 组件截图的中文字体在云沙箱里与基线有差（main 上同样差），不在沙箱里批准基线。
- Lettering 的最坏情况会在控制台打一条 warn，是预期的，不算报错。
