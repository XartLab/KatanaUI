# 搜索框、时刻、取色、@ 提及（#544）

表单里的四件：SearchField（放大镜加清除）、TimePicker（逐段打字加时刻列表）、ColorPicker（色块按钮点开面板）、MentionInput（打 @ 引用品种与策略，AiPromptInput 的 `mentions` 也是它）。

## Sub-features

- `search-clear` 有字时按 Esc 或点清除钮：字清空，焦点在框里，框宽不变；空着按 Esc 不拦。
- `search-submit` 有 `onSubmit` 时按 Enter 提交当前词；输入法组字与禁用态不触发。
- `search-list` `variant="ghost"` 作列表首行，↓ 进第一项、↑ 进最后一项（或按 `aria-controls`）；三档高度 26 / 30 / 36px。
- `time-type` 在时、分两段里直接打：能打不在格上的 09:31；范围外框边变危险色，值照样回调。
- `time-list` 点时钟钮或在框里按 Alt + ↓：列表开，当前值居中有焦点；↑ ↓ 首尾相接，Enter 或点一格后收起，焦点回时钟钮。
- `color-panel` 点色块按钮：焦点在取色面；方向键与拖动改色，按钮上的 hex 跟着变；换写法不改值；读不懂的字回车后退回。
- `color-saved` 加号存到最前（同色不重复）；拖动或 Alt + ← → 换位；Delete 删，焦点留在相邻一格。
- `mention-insert` 打 @（前面不用空格）：候选按品种、策略分组；打名字、代码或别名过滤；Enter 插入一整块。
- `mention-delete` 光标紧跟提及按 Backspace：整块删；Ctrl + Z 找回。
- `mention-prompt` AiPromptInput 里候选开着时 Enter 是插入，关着才发送；发出的字里提及写成 `[@名字](类别:id)`。

## How to get to it (user POV)

- 文档站左侧目录「表单控件」一组：`#/search-field`、`#/time-picker`、`#/color-picker`、`#/mention-input`。

## Driving it with kui.mjs

前置：`$KUI doctor` 全 OK。还没有专门的流程，用 `$KUI shot <页 id>` 截图，再手走：

- **搜索。** `#/search-field` 第一行的框里有「6」，`search-field-hits` 三条；按 Esc → 框空、五条。
- **时刻。** `#/time-picker` 第一行点「选时刻」→ 焦点在 09:30（09:31 前面最近的一格）；按 ↑ → 15:00；Enter → `time-picker-value` 是 `15:00`。
- **取色。** `#/color-picker` 点「MA20 #eebd30」→ 按 ← → `color-picker-value` 变了、折线同色；在「颜色值」里打 `rgb(95 174 140)` 回车 → `#5fae8c`。
- **提及。** `#/mention-input` 的「向交易助手提问」里打 `看看@byd` 回车 → 出现 `@比亚迪`；再回车 → `mention-prompt-sent` 是 `看看[@比亚迪](symbol:002594.SZ)`。
- **证据。** `packages/react/browser/arc-pickers.browser.test.tsx` 的行为用例逐条走过上面这些。

## Gotchas

- 候选与面板在顶层（top layer），不在 `[data-gallery]` 里面；用 `page` 找。
- 吸管钮只有支持 EyeDropper 的浏览器才画，无头环境点了也取不到屏幕颜色。
- 每页最后一行是最坏情况示例，读屏名带「范围外」「很长的」这类字，定位时别混。
