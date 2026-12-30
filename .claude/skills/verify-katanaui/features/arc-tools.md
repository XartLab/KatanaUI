# 状态点、复制按钮、用户菜单、带抓手的排序列表（#545）

三件小工具件加 DragRipple 的抓手模式，行为照 Arc（MIT）。断言在 `browser/arc-tools.browser.test.tsx`。

## Sub-features

- `status-dot-change` 换状态：形状原地变，后面的字不挪。
- `copy-button-ok` / `copy-button-failed`：按钮宽度不变，图标与字换成结果，`role=status` 播报，1.8 秒后复原。
- `user-menu-keys`：一组开关只停一次，← / → 换选项不收菜单，↑ / ↓ 首尾相接，Esc 收起后焦点回触发钮。
- `user-menu-signout`：退出中那一行转圈、再按无效，结束后菜单收起。
- `handle-reorder`：抓手能拖，行里别处拖不动，行里的按钮照常点；抓手上 ↑ / ↓ 挪一格，焦点跟着。

## How to get to it (user POV)

- 文档站 `#/status-dot`、`#/copy-button`、`#/user-menu`；抓手在 `#/drag-ripple` 的「抓手」那一格。

## Driving it with kui.mjs

还没有流程（手走）。前置：`$KUI doctor` 全 OK。

- **状态点。** 点「下一个状态」三次，量「上交所」的左边，三次相同。
- **复制。** 先授剪贴板权限，点「复制代码」，读剪贴板是 `600519`；收回权限再点，出「复制失败」，最后一行另出 Toast 写原因。
- **用户菜单。** 聚焦「林知远」，按 ↓ 开，按三次 ↓ 到「在线」，→ 换成「忙碌」，头像上的点变红；End 到「退出登录」，Enter，0.9 秒后菜单收起。
- **抓手。** 拖「贵州茅台」的抓手往下过两行，松手换位；在名字上拖不动；点复制钮照常复制。

## Gotchas

- 触屏拖动要用真的触摸事件（CDP `Input.dispatchTouchEvent`）；鼠标模拟测不到 `touch-action`。
- 列表比滚动框长时，拖动不会自动滚。
