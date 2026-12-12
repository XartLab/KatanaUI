# 拓展 fx 第三批 B（#391）：拖拽重排、生成图加载

两件泛用动效，出处 vibedesign.tips 005 / 024。数在 `packages/react/src/lib/`（drag-ripple-model、image-loading-model），性质测试是同名的 `*.test.ts`（fast-check），浏览器几何 `browser/fx3b.browser.test.tsx`。

## Sub-features

- `drag-lift` 拿起：在一项上按住挪过 4px，那一项挂 `data-lifted="pointer"`，跟着鼠标走；竖排时计算 `scale` 是 0.9、往右让 16px，横排时往上抬自身高度的 0.6。
- `drag-ripple` 涟漪：拖动中 `.k-drag-ripple-line` 挂 `data-shown`，在要落的缝里；线前的项往前（上 / 左）、线后的往后，挨着线的那项位移最大（≤ 8px，图标那列 ≤ 10px），越远越小。拖回原处时线消失。
- `drag-drop` 放下：松手后 DOM 顺序变了、只挪了被拖的那一项，约 0.3 秒后各项停在新排布上；页上那行「Alpha · Bravo …」跟着变。
- `drag-cancel` 取消：拖着按 Esc，或在框外（四周再放宽一项的宽 / 高）松手，顺序不变、全部弹回。
- `drag-keyboard` 键盘：Tab 进列表，↓ 换焦点，空格拿起（`data-lifted="keyboard"`），↓↓ 挪、出线，空格放下；`[role=status]` 依次读「已拿起…第 2 位」「…第 4 位」「已放下…」。拿起后 Esc 取消。
- `image-wait` 呼吸：图案页签切九种，主预览的点阵跟着换；调参面板拖滑条，图立刻变；双击一行还原该行，动过后出现「还原」。
- `image-reveal` 出图：点「完成」后先看到彩色圆点（半调）由小变大到铺满，再对焦出原图，根节点挂 `data-revealed`。
- `image-error` 出错：点「出错」后点阵停在当前帧，`data-status="error"`。

## How to get to it (user POV)

- 文档站「动效」下的 `#/drag-ripple`、`#/image-loading`。
- 生成图那页有「实时 / 暂停」开关，开实时会自己在等待与完成间循环；自动化浏览器默认暂停，用「完成」「出错」「再生成」按钮。

## Driving it with kui.mjs

前置：`$KUI doctor` 全 OK。还没有 `drive fx3b` 流程，先用 `$KUI shot drag-ripple --full`、`$KUI shot image-loading --full` 留整页图，交互照下面手动走（Playwright 的 `page.mouse` 真鼠标）。

- **拿起与涟漪。** 竖排卡片那块，按住 Bravo 往下挪约 110px 停住：Bravo 缩小偏右，Delta 与 Echo 之间出一条细线，Charlie / Delta 往上、Echo / Foxtrot 往下。
- **放下。** 接着松手：下面那行字变成 `Alpha · Charlie · Delta · Bravo · Echo · Foxtrot`。
- **键盘。** 点「复原」，Tab 进竖排列表，走上面 `drag-keyboard` 的键，读 `[role=status]` 的文字。
- **出图。** 生成图页点「完成」，约 250ms 时截主预览是彩色网点，约 2 秒后 `[data-slot="image-loading"][data-revealed]`。

## Gotchas

- 触屏不起拖（同 DataGrid），用键盘或页面自己的上移 / 下移。
- 组件截图在减少动态效果下截；DragRipple 的定格帧要先切回 full（测试里切了），否则看不到涟漪。
- ImageLoading 的 src 必须同源或 data:，跨域图取不了色，会跳过半调直接淡入。
- 九格定格都是 t = 3s：光带那一刻刚好在框外，暗是对的。
