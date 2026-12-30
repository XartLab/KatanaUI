# OpStatus 操作状态行

一个操作的就地状态行：一句话写进行到哪、结果或失败原因；进行中且知道总数时下面一条 2px 细进度条。五种语气（空闲、进行中、完成、警示、失败）一样高，空闲不给字也占着位置，下面的内容不挪。

## Sub-features

- `op-height` 五种语气（连不给字的空闲）外框一样高（约 20px）；「五种语气」两行里每格的虚线框一样高。
- `op-bar` 进行中且知道总数：字下面一条 2px 细条，填到 done / total；完成、失败时条不见。
- `op-flow` 「点一下走一遍」：点「Extend 12 months」，按钮转圈、状态行逐月走到「Done · 41,280 bars added」；点「Run and fail」走到第 7 个月停在红字「Failed at month 7 …」。下面那条虚线全程不动。
- `op-color` 完成是主墨色（不是绿），警示黄，失败红；换红涨绿跌（根上 `data-updown="cn"`）完成仍不是绿。
- `op-truncate` 长句一行截断加省略号，悬停出全文（title）；放得下的不出提示。
- `op-worst` 最坏情况：超长中文、超长无空格英文、total = 0 不画条、done > total 画满、负数当 0、一万步。

## How to get to it (user POV)

文档站左侧目录「反馈 → OpStatus 操作状态行」，地址 `#/op-status`。

## Driving it with kui.mjs

还没有 `drive` 流程：用 `$KUI shot op-status` 截图，交互直接用 Playwright。

- **占位。** `[data-gallery="op-status"] [data-slot="op-status"]` 前十个（两行五种语气）`getBoundingClientRect().height` 全相等。
- **流程。** `getByTestId('op-status-flow')` 里记下虚线那一行的 `top`；点 `getByTestId('op-status-run')`，每 200ms 读一次 `[data-slot="op-status"]` 的文字与 `[data-slot="progress"]` 的 `visibility`，约 3 秒后文字以「Done」开头、条 `hidden`；虚线 `top` 始终不变。点 `op-status-fail`，约 1.6 秒后文字以「Failed at month 7」开头，颜色等于 `--k-status-danger-foreground` 解析出的值。
- **截断。** 「最坏情况」第一格的 `.k-op-status-text` 有 `title`，等于完整的一句；「五种语气」里的短句没有 `title`。
- **证据。** 截图存 `.scratchpad/shots/`；PR #485 的正文列了文件名。

## Gotchas

- 「点一下走一遍」每 220ms 走一步，截图前等它走完，或截别的行。
- 颜色有 `--dur-hover` 的过渡：换语气后等一帧再读计算色。
