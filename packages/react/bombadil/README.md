# 文档站的性质测试（Bombadil）

[Bombadil](https://github.com/antithesishq/bombadil)（Antithesis，MIT）是给 Web UI 做性质测试的工具。它不按剧本走，而是在页面里随机点击、按键、拖拽、滚动，每走一步就检查一遍我们写下的性质（LTL 时序逻辑：`always`、`eventually`、`next`，可以加时限）。

它和别的测试分工如下：

| 测试 | 管什么 |
| --- | --- |
| 单测、e2e | 这几步操作的结果对不对 |
| pixelgate、Happo | 画面长得对不对 |
| Bombadil | 不管怎么操作，都不该出现的事 |

## 跑

```bash
pnpm explore                        # 在仓库根目录跑，默认 5 分钟，无头
EXPLORE_TIME=30m pnpm explore       # 夜间长跑
EXPLORE_PAGE=data-link EXPLORE_TIME=30s pnpm explore # 指定入口及持续时间
EXPLORE_URL=http://127.0.0.1:5173/ pnpm explore # 复用已有站点，不启动或停止服务器
EXPLORE_DIST=1 pnpm explore         # 直接预览现有的 packages/react/dist
EXPLORE_EXIT_ON_VIOLATION=1 pnpm explore
```

- 默认用 `vp dev`，不打包，不打开窗口。`EXPLORE_URL` 只接收本机 HTTP 组件站，不跟随重定向。`EXPLORE_TIME` 用正整数和 `s`、`m` 或 `h`。`EXPLORE_HEADED=1` 已停用。
- GitHub Actions 的 **CI** 支持手动指定时长，同仓 PR 也自动触发。Bombadil 复用主检查构建的站点，五个入口各自随机探索，默认每个入口 30 秒。单个入口失败不会取消其余任务，日志和生成的轨迹按入口保留在 Actions 的产物里。
- 有违例时退出码非零。轨迹写在 `packages/react/node_modules/.cache/katana-ui-explore/trace-*.bin`，有三种看法：
  - `pnpm exec bombadil browser inspect <轨迹>`：逐步回放，带截图。
  - `pnpm exec bombadil trace --json <轨迹>`：每个状态一行 JSON，可以用 jq 筛。
  - `pnpm exec bombadil trace --state 380..384 --screenshots <目录> <轨迹>`：导出那几步的截图。
- 复现：`bombadil browser test <地址> bombadil/docs-site.spec.ts --reproduce <轨迹>`。这是尽力复现，页面行为一旦和轨迹对不上就会失败。
- 仓库自带的 Bombadil 支持 Linux x64、Linux ARM64 和 Apple Silicon，需要有 Chrome。Windows 上使用已有的 Playwright 自动回归。
- 在 `packages/react` 下运行回放和导出命令。随机覆盖不保证每次都触发所有操作。稳定复现的操作序列保留在 `e2e/data-grid-*.spec.ts`、`e2e/a2ui-link.spec.ts`、`e2e/link-group.spec.ts`、`e2e/review-linked.spec.ts` 和 `e2e/ui-gallery-analytics.spec.ts`。判定逻辑及其反例随 `scripts/explore.test.ts` 运行。

## 查的性质（`docs-site.spec.ts`）

| 性质 | 说的是 |
| --- | --- |
| `noUncaughtExceptions` / `noUnhandledPromiseRejections` / `noConsoleErrors` / `noHttpErrorCodes` | Bombadil 的默认性质 |
| `entryRendered` | 指定的 `EXPLORE_PAGE` 入口在 10 秒内挂载实际示例 |
| `gridSelectionMatchesRows` | `data-grid` 的可见行、批量选择数和全选框一致，允许部分虚拟行未挂载 |
| `tradeInsightMatchesRows` | `data-link` 的品种筛选、逐笔股数、汇总、所选成交及洞察卡一致 |
| `a2uiFillInSync` | `a2ui-catalog` 打开成交联动后，蜂群图、分支图、交接回放、洞察卡和带关联信息的成交回执在 500 毫秒内一致 |
| `chartsShareGroupState` | `link-group` 的同组图表共享品种、周期和游标，自选只影响同组品种 |
| `timelineReviewMatchesRows` | `event-timeline` 的区间正序，表格行数、事件总数和当前行序号一致 |
| `themeInSync` | 文档站外壳的主题和根节点的 `data-theme` 一致 |
| `noBrokenText` | 活的演示区里不出现 `NaN`、`undefined`、`[object Object]`，代码块、示例说明与输入标签除外 |
| `noHorizontalOverflow` | 没有哪个件把整页撑出横向滚动 |
| `overlaysInViewport` | 显示中的浮层（popover、menu、弹出式 listbox、悬浮 tooltip、dialog）整个落在视口内。正文里的常驻图表列表和静态示例卡随文档滚动 |
| `escapeClosesOverlay` | 有浮层时按 Escape，下一步至少少一层；tooltip 不算，因为文档站有常开的演示 |

动作方面：侧栏换页的比重压低，主要在件上点击、按键盘（方向键、Home/End、Enter、空格、Escape、Tab）、在演示区里拖拽（覆盖滑块、分隔条、刷选、图表平移），再加上输入、滚动、前进后退。

## 写新性质时注意

- 浮层要排除 `data-state="closed"`：无头 Chrome 里退场动画可能停住，Radix 会一直挂着正在退场的元素。
- 不用 `extras/resources` 的泄漏性质：它读的是 GC 前的计数，误报很多（2026-11-22 用强制 GC 核对过）。要查泄漏，用 Playwright 先调 `HeapProfiler.collectGarbage` 再读数。
- 报出违例后，先用截图或 Playwright 复现一遍，确认是真的再开 issue。
