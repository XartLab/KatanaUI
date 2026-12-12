# 弹出层

点触发钮打开一块浮层：Popover 是不打断的说明浮层，Dialog 是要裁决的模态框。用户按 Esc、点外面（Popover）或点「取消」（Dialog）把它关上，焦点回到打开它的那个钮。非模态浮层还认「滚动即关」：装着它的页面一滚就关，不跟着锚点滚出屏幕还开着。
连续性（#332）：弹层从触发器那一侧长出来、沿原路收回；开着时触发钮停在按下档；菜单收起时退场真的播；工具条图标钮的菜单从钮本身长出来（morph）；对话框、抽屉开着时整站舞台往后退一点。

## Sub-features

- `popover-open` 点「弹层」或焦点在钮上按 Enter：浮层出现，钮的 `aria-expanded` 变 `true`，焦点进到浮层里。
- `popover-esc` 按 Esc：浮层消失，焦点回到「弹层」钮。
- `popover-outside` 点浮层外的空白：浮层消失。
- `popover-scroll-close` 页面滚动：浮层关掉；页面上别的滚动容器（侧栏）滚不关；滚过以后再开，不会刚开就被上一次滚动关掉。
- `dialog-open` 点「对话框」：模态框「恢复默认布局」出现，焦点落在第一个钮「取消」上。
- `dialog-esc` 按 Esc：模态框关上，焦点回到「对话框」钮。
- `dialog-cancel` 点「取消」：同样关上。
- `popover-direction` 弹层的 4px 位移朝向触发器：开在下方 `--k-pop-y` 是 `-4px`（从上面落下），开在上方是 `4px`；退场沿原路收回。
- `trigger-held` 弹层开着时触发钮的底色等于 `--k-actionable-background-active`（按下档），收起后回到静止。
- `menu-exit` 下拉菜单按 Esc：菜单留在页上、`data-state="closed"`、`animationName` 是 `kc-pop-out`，放完才消失（以前当场消失，#332 修）。
- `menu-morph` 下拉菜单页的「更多操作」图标钮：菜单第一帧是钮的大小、静止时左上角对齐钮（盖住它），钮挂 `data-morph-source`、透明；Esc 后 `kc-morph-out` 缩回，放完钮回来。
- `stage-recede` 开抽屉 / 对话框：`[data-overlay-stage]`（文档站是 `.gal-shell`）的 `scale` 变成 `0.985`，关上回到 `none`。
- `room-edges` 浮层避让（#382，vibedesign 026）：把视口压到 480×320，触发器贴四边与四角（文档站任一弹层页），打开 Popover、菜单、Select、Tooltip、HoverCard：浮层矩形离视窗四边 ≥ 16px，离触发器 8px（翻转后同样）。
- `room-scroll` 浮层里内容超长（同一小视口）：浮层高 ≤ 视窗高减 32px、内部能滚；底下被截断时底边渐隐（`data-overlay-fade="bottom"`），滚到底换成顶边。
- `room-detach` 吸顶栏下的触发器（文档站页上给栏写 `data-overlay-inset="top"`）：Popover（`closeOnScroll={false}`）开着时把触发器滚进栏下面，浮层 `data-overlay-detached`、`visibility: hidden`；滚回来重新出现。
- `room-dialog-line` 对话框正文滚进标题下面：标题栏底下才出现 1px 分隔线，滚回顶收掉；标题栏与操作行始终在视窗内。
- `room-follow` 图表悬停气泡（如 `#/equity-curve`）：光标右侧剩余放不下气泡（宽 + 16px）才翻到左边，往回退不满 24px 不换回。
- `tooltip-timing` 工具条上悬停停 500ms 才出提示；出了以后移到邻居立即换字（预热窗口由 UI SDK 定：写死 400ms、全页共用（不再按 Provider 分），`skipDelayDuration` 保留名字但不起作用，#263）；离开够久再进又要等 500ms（#251）。

## How to get to it (user POV)

- 文档站左侧目录「浮层」一组：`Popover 弹层`（`#/popover`）、`Dialog 对话框`（`#/dialog`）。
- 连续性的几条在 `#/dropdown-menu`（「菜单」与「更多操作」图标钮）和 `#/sheet`（「右侧抽屉」）。
- 「滚动即关」在新闻流的组合过滤条上：`#/news-feed`，过滤条末端的「添加过滤」是一处真的非模态浮层，锚点在长页面里。
- 键盘：Tab 到触发钮，Enter 或空格打开，Esc 关。

## Driving it with kui.mjs

前置：`$KUI doctor` 全 OK。流程从 `#/popover` 开始，中途点目录换到 `#/dialog`、再换到 `#/news-feed`。

- **开弹层。** `section.getByRole('button', { name: '弹层', exact: true }).click()`。`[data-slot="popover-content"]` 可见，标题「取数口径」，钮 `aria-expanded="true"`，焦点在浮层里。浮层的 `--k-pop-y` 跟 `data-side` 对得上（bottom → `-4px`，top → `4px`）；钮的底色等于一个写着 `background: var(--k-actionable-background-active)` 的探针元素的底色，且不同于点开前。
- **Esc 关弹层。** `page.keyboard.press('Escape')`。`popover-content` 数量为 0，钮 `aria-expanded="false"`，焦点在「弹层」钮上。
- **键盘开。** 焦点仍在钮上，按 Enter。浮层又出现。
- **点外面关。** 在触发钮右边 300px 处点一下（`page.mouse.click`，那里是空白）。浮层消失。
- **换到对话框页。** `page.getByRole('navigation', { name: '文档目录' }).locator('a.k-sidenav-link[href="#/dialog"]').click()`，等 `[data-gallery="dialog"]`。
- **开对话框。** 点 `getByRole('button', { name: '对话框', exact: true })`。`getByRole('dialog', { name: '恢复默认布局' })` 可见，页上只有这一个 dialog，焦点在「取消」上。
- **Esc 关对话框。** 按 Escape。dialog 数量为 0，焦点在「对话框」钮上。
- **取消关对话框。** 再开，点框里的「取消」。dialog 数量为 0，焦点回到「对话框」钮。
- **菜单退场。** 目录换到 `#/dropdown-menu`，点「菜单」，等 400ms，按 Escape，同一刻读 `[role="menu"]`：还在，`data-state="closed"`，`animationName` 是 `kc-pop-out`；随后数量变 0。
- **morph。** 点 `[aria-label="更多操作"]`（图标钮）。把菜单的动画拨到 0 读尺寸：宽高与钮相差不到 2px；放完后菜单左上角与钮相差不到 2px；钮 `data-morph-source` 在、`opacity` 是 `0`。按 Escape：菜单 `animationName` 是 `kc-morph-out`，消失后钮的 `data-morph-source` 摘掉、`opacity` 回到 `1`。
- **舞台后退。** 目录换到 `#/sheet`，点「右侧抽屉」：`[data-overlay-stage]` 的 `scale` 等到 `0.985`；按 Escape：抽屉消失、`scale` 回到 `none`。
- **开「滚动即关」的浮层。** 目录换到 `#/news-feed`，等 `[data-gallery="news-feed"]`。用 DOM 点开「添加过滤」（`document.querySelector('[data-slot="news-facet-add"]').click()`，先 `scrollIntoView({ block: 'center' })`）。`[data-slot="popover-content"][data-state="open"]` 可见。
- **压到 1100×800 再滚侧栏。** `page.setViewportSize({ width: 1100, height: 800 })`；`.k-sidenav-scroll` 的 `scrollTop += 200`（实测 9697 → 9897）。浮层还在。
- **滚页面。** 鼠标移到正文右侧的空白处（`page.mouse.move(900, 600)`）再 `page.mouse.wheel(0, 600)`。`window.scrollY` 从 0 到 600，浮层关掉。
- **滚过以后再开。** 再 DOM 点开「添加过滤」：浮层在，等 300ms 还在；按 Esc 收掉。
- **确认对话框（#238）。** 换到 `#/alert-dialog`，点「平仓」（`exact: true`）。`getByRole('alertdialog', { name: '平掉 BTCUSDT 多单' })` 可见，焦点在「取消」上；点页面左上角（背板）对话框还在；按 Escape 关掉，页上「最后一次：还没选」不变，焦点回「平仓」钮。再开、点框里的「平仓」：关掉，页上写「最后一次：平仓」，确认钮字色是 `--k-actionable-negative-foreground`。「删除自选列表」开的是 sm，宽 320。
- **证据。** `$KUI drive overlays`：十六步十六张截图，`popover-open.aria.yml`、`dialog-open.aria.yml` 是打开时浮层与模态框的 ARIA 快照。

- **提示时间（手走，还没有流程）。** 换到 `#/toolbar`，视口里的 `getByRole('toolbar', { name: 'Example toolbar' })`。鼠标移到「Alerts」钮上：0.4 秒内页上没有 `[data-slot="tooltip-content"]`，停到 0.5 秒出现「Alerts」。紧接着移到「Draw」：立即换成「Draw」，不再等。把鼠标移出去等 400ms 预热过去再回到「Alerts」：又要等满 0.5 秒。按下按钮提示就收。判据是出现的时刻，要么用 Playwright 的 `page.clock`（`install` 后 `pauseAt`、`runFor`，e2e 里就是这样），要么用 `performance.now()` 量从移入到提示出现的毫秒数（应在 500 到 600 之间，换字应小于 100）。留截图与提示出现时刻的数值。

## Gotchas

- 浮层与对话框现在原地渲染（UI SDK：原生 `<dialog>` 与 popover 进顶层，没有页面根部的 portal，#263），DOM 位置在触发器附近、可能在 `[data-gallery]` 里面；用 `page.locator('[data-slot=...]')` / `page.getByRole('dialog')` 按角色与 slot 找，不要靠它在 DOM 里的位置。
- `#/dialog` 页上还有「代码开的对话框」等别的钮，名字要 `exact: true`，否则「对话框」会匹配到好几个。
- 浮层有入场动画（`kc-pop-in`）：断言可见性用会等待的 `expect(...).toBeVisible()`，不要开完立刻量尺寸。
- **开「滚动即关」的浮层一律用 DOM 点击**（`el.click()`）：文档站页头是 sticky 的，Playwright 的 `click` 被挡住时会自己再滚一次页面，那一下滚动本身就会把浮层关掉，结果不算数。
- **滚轮要落在没有自己滚动条的空白处**：移到正文右侧（左边 420 是面板、右边是 `.gal-main` 的底色）再滚；落在新闻列表或侧栏上，滚的是那个容器，页面不动，断言「页面滚了就关」会变成假通过。
- 1100×1500 的默认视口下侧栏（11916px 的内容）与新闻列表都装不满一屏、滚不动；要证明「别的容器滚不关」先把视口压到 1100×800（流程里这么做的），否则那一步是空的。
- **走不到的一支**：文档站上能开的浮层都装不满一屏（新闻流「添加过滤」的浮层实测 76px，`#/select` 只有三个选项），所以「浮层自己里面滚不关」这一支没在文档站上验过；它由 `lib/scroll-dismiss.ts` 里「容器不包含锚点就不算」那句管着，要验得换一个选项很多的真实调用方。
- 侧栏的滚动容器是 `.k-sidenav-scroll`（不是 `.gal-side`），后者 `height: 100vh`、自己不出滚动条。