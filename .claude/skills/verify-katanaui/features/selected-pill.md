# 选中块：换项才滑，尺寸变化直接落位（#503）

ToggleGroup（`size="sm"`）、Pagination、FloatingNavbar、ThemeSelector、AiArtifact、PixelBrushCanvas 的选中底块（或环）是一个在选项之间滑的共享元素。
换选中项时它从上一项滑过来；选中值没变、只是件跟着页面重排（收起目录、容器换宽、父级重渲染）时，它直接贴在选中项上，不从旧位置飞过去。

## Sub-features

- `pill-slide` 点另一项：中途帧的选中块在起点与终点之间，放完贴在新选中项上。
- `pill-lands` 选中值不变、件被挪位：两帧内选中块相对选中项的偏移等于静止时的值，没有「选中项黑字、没底色」的一段。

## How to get to it (user POV)

- `#/toggle-group`：第一行右边那组 `getByRole('group', { name: '周期（工具条样式）' })`（日 / 周 / 月，默认选中「周」），选中块是组里的 `[data-slot="toggle-group-pill"]`。
- 同一做法的页：`#/pagination`、`#/theme-selector`、`#/ai-artifact`、`#/floating-navbar`、`#/pixel-brush-canvas`。
- 挪位的办法：页头左边的「收起目录」钮（文档站自己的状态，收起后内容区左移约 290px，件随之重渲染）。

## Driving it with kui.mjs

前置：`$KUI doctor` 全 OK。还没有流程文件，手走。

- **滑。** 点「月」，约 40ms 后读选中块与「月」的 left 差：不为 0（2026-12-16 实测 -18 到 -22px）；800ms 后为 0。
- **落位。** 点「收起目录」，等两个 `requestAnimationFrame` 后读同一个差：等于点之前的静止值（ToggleGroup 为 0；ThemeSelector 的环是 -3，因为它比按钮大一圈）。修之前这里读到 200 多 px。
- **改视口。** `setViewportSize` 到 760 宽（侧栏收起），两帧后差为 0。
- **证据。** 换项中途、收起目录后两帧各一张截图，Graphite 与 Console（`?theme=console`）各走一遍。

## Gotchas

- 单纯改视口在这一页不会重渲染件，修之前也不飞；要证明「尺寸变化不飞」得用「收起目录」这种重排与重渲染落在同一次提交里的动作。
- 选中块的字先变成选中色、底块随后滑到：中途帧字与底块不重合是设计，不是 bug。
