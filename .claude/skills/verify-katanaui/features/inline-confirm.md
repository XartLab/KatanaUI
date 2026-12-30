# InlineConfirm 就地确认

不开对话框的二次确认：点「清除」，按钮下面展开一块（标题、逐条影响、末句、「取消」「确认」），左边一条红细线。展开时焦点落在取消上，Esc 等于取消，关上后焦点回到「清除」。

## Sub-features

- `ic-open` 点「Clear dataset」（或「清除数据集」）：块从 0 高长出来（约 0.33 秒），焦点落在「Cancel」上。
- `ic-esc` 块里按 Esc：块收起，焦点回到「Clear dataset」。
- `ic-confirm` 点「Clear 41,280 bars」：块收起，下面的状态行写「Cleared · 41,280 bars removed」，焦点回到「Clear dataset」。
- `ic-keyboard` 用 Tab 到「Clear dataset」按 Enter 打开、按 Esc 关上：直接到位，不播展开。
- `ic-copy` 「展开的样子」英文与中文两份、窄 220px 一份：长句按字断行，按钮窄了换行。
- `ic-worst` 最坏情况：超长中文标题、无空格网址条目、二十条影响；没有条目也没有末句的只剩标题与两个按钮。

## How to get to it (user POV)

文档站左侧目录「反馈 → InlineConfirm 就地确认」，地址 `#/inline-confirm`。

## Driving it with kui.mjs

还没有 `drive` 流程：`$KUI shot inline-confirm` 截图，交互直接用 Playwright。

- **打开。** `getByTestId('inline-confirm-en').getByRole('button', { name: 'Clear dataset' })` 点一下；`getByRole('alertdialog', { name: 'Clear “CSI 300 · 1m bars”?' })` 可见，`document.activeElement` 的字是「Cancel」。
- **Esc。** 按 Escape：`alertdialog` 消失，`activeElement` 是「Clear dataset」那个按钮。
- **确认。** 再打开，点「Clear 41,280 bars」：同一个容器里 `[data-slot="op-status"]` 的字是「Cleared · 41,280 bars removed」。
- **细线。** `[role="alertdialog"]` 的 `border-left-color` 等于 `--k-status-danger-foreground` 解析出的值、宽 2px。

## Gotchas

- 页上「展开的样子」与「最坏情况」几块是开着摆的（`focusOnOpen={false}`），不抢焦点；验焦点只用「点开」那两行。
- 关上后焦点要等一帧才稳（收起时面板会先把焦点丢掉，件在下一帧还回去）：读 `activeElement` 前等一帧。
