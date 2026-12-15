# ContributionBar 分段贡献条

一根横条的全长对应满分，每段长 = 这一项贡献的分 ÷ 满分；缺的项不画也不占长，负贡献画成从末端往回盖的斜纹，超满分截在末端、右端一道亮竖线。指到一段（或聚焦后按 ← →），那段照常、其余变淡，拆解卡里对应那一行高亮。KatanaUI#484。

## Sub-features

- `segments` 段首尾相接，段宽像素比例 = 分值比例；段与段之间 1px 容器底色的缝。
- `missing` 缺的项不画、不占长；读屏名里念「名缺」。
- `full-empty` 全满铺满整根；全空只剩轨道。
- `palette` 段的颜色是 TONE_SAFE_SERIES：蓝、黄、紫、浅灰、青，第 6 个起深灰；页上切「红涨绿跌 / 绿涨红跌」，分类色都不变，也不像涨跌色。
- `hover-link` 悬停联动：指到一段，其余段 opacity 0.35，拆解卡贴着那一段出来（放不下翻面，离视窗 16px），卡里那一行高亮；移开收起。
- `keyboard` Tab 聚焦整根（2px 焦点环画在条外），← → 在段间走、Home / End 到头尾、Esc 回到整根；走到的段写进 aria-live 区域。
- `worst-case` 最坏情况：超长中文名与 *ST 前缀、负贡献、超满分、NaN、0 项、30 段。

## How to get to it (user POV)

文档站左侧目录「量化 → ContributionBar 分段贡献条」，地址 `#/contribution-bar`。数据是编出来的龙头分（满分 100，6 项因子），页上写明。

## Driving it with kui.mjs

前置：`$KUI doctor` 全 OK。目前没有流程脚本（手走，或 `$KUI shot contribution-bar`）。演示外层 `[data-testid="contribution-bar"]`，条是 `[data-slot="contribution-bar"]`，段是 `.k-cb-seg[data-key]`。

- **读屏名。** `[data-testid="cb-regular"]` 第一根条的 `aria-label` 是「示例科技的龙头分 87 · 按 5/6 项算：动量 32，换手 13.7，成交额 19.6，市值 7.1，连板 15，量比缺」。
- **悬停联动。** `[data-testid="cb-linked"]` 第一根条上悬停 `[data-key="turnover"]` → 其余段 `opacity` 0.35；body 下出现 `[data-slot="breakdown-card"]`，`data-side="bottom"`，`tr[data-state="active"]` 的 `data-key` 是 `turnover`；移开后卡消失。
- **键盘。** 聚焦同一根条 → 按 → 两次 → `[data-slot="contribution-live"]` 文字是「换手 13.7」，卡里高亮行是 `turnover`；Esc → 段都不变淡，卡里没有高亮行。
- **涨跌约定。** 点「绿涨红跌」：段的颜色不变（分类色不跟 data-updown）。
- **最坏情况。** `[data-testid="cb-worst"]`：第一根有 `[data-slot="contribution-deduction"]`，第二根有 `[data-slot="contribution-overflow"]`，「0 项」那根没有段，「30 段」那根有 30 个 `.k-cb-seg`。
- **证据。** 每步截图；像素由 `browser/contribution.browser.test.tsx` 的组件截图守着，行为与颜色由同一文件的断言守着。

## Gotchas

- 悬停联动的卡挂在 body 上（createPortal），不在 `[data-gallery]` 预览区里：截预览区截不到卡，要截整页或按卡的包围盒截。
- 窄视窗（480px）下指到靠底的条，卡会翻到侧面或上方；那是避让，不是错位。
