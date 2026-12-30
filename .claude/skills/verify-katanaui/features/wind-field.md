# 风场草地 WindField（#470）

画布背景：定向草丝被底风与一对反向旋转的旋翼涡吹弯，旋翼对 16 秒走一圈 8 字，掠过河道时水面起同心波。画面是时间的纯函数；暂停、still、减少动态效果时静止。WebGL2，没有时只留 children。

## Sub-features

- `wind-run` 运行：点「实时」后第一块画布像素隔 600ms 会变。
- `wind-dense` 密度：点「密度 30（约 9 万根）」后第一块的场景名变成「密度 30 · 约 9 万根」，画布仍有像素、控制台无报错。
- `wind-still` 静止：第 4 块（still time 4）与第 5 块（减少动态效果）的像素哈希隔 600ms 不变。

## How to get to it (user POV)

- 文档站左侧目录「动效」下的 `#/wind-field`。
- 顶上「实时 / 暂停」「换种子」「密度」三个控件；下面一大块默认，再四块依次是 rotors=false、梢色 --accent、still 第 4 秒、减少动态效果。

## Driving it with kui.mjs

前置：`$KUI doctor` 全 OK。

- **画布尺寸。** 每块 `[data-slot="wind-field"] canvas` 的 `width` = `clientWidth × min(DPR, 2)`。
- **运行与静止。** 先点「实时」：第 1 块像素哈希隔 600ms 不同；第 4、5 块相同。读像素用 `drawImage` 到 2D 画布（WebGL 画布开了 preserveDrawingBuffer）。
- **密度。** 点密度按钮，等场景名变化，`pageerror` 为空。

## Gotchas

- 文档站在自动化浏览器里默认「暂停」实时，要看动先点「实时」。
- 云沙箱没有 GPU，WebGL 走 swiftshader，9 万根每帧要几百毫秒：只验有画面、不报错，不量帧率。
