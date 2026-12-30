# PeriodStrip 时段条与 FactList 事实表

时段条：一天切成几段，每段一格（段名、时间范围、迷你走势、读数、一个词、脚注），点一格展开、再点收起；没读数的格虚线、不能展开。搬自 KATANAview #2980（#534）。
事实表：展开明细里「标签 + 等宽读数 + 时刻」一行一项（FactList，同一张票的第二件）。

## Sub-features

- `period-toggle` 「正常」一行默认展开开盘；点「上午」它变展开（aria-expanded=true、底更亮、边更亮），开盘收起；再点「上午」收起。
- `period-muted` 「盘中」一行的下午、尾盘是虚线边、写「未到」，点了不展开；Tab 仍能停在上面，读屏名「下午，未到」。
- `period-gap` 「盘中」的上午 values 里有 null：线在缺的地方断开，不连过去。
- `period-keys` Tab 在格子之间走，Enter / Space 展开或收起，焦点环 2px。
- `period-compact` 「compact」两条并排：只写读数与词，段名在表头一次。
- `period-narrow` 330px 窄格：时间范围收起、内距收紧，读数不缩；240px 时脚注省略。
- `period-updown` 「红涨绿跌」「绿涨红跌」两行读数与走势的颜色相反。
- `period-worst` 超长 *ST 段名省略、-99.99%、零、只有一个点（不画线）、缺值、8 段、空列表。
- `fact-list` 事实表每项标签、读数（涨跌色）、时刻；窄时每行一项。

## How to get to it (user POV)

- 文档站左侧目录「报价与行情 → PeriodStrip 时段条」，地址 `#/period-strip`；事实表 `#/fact-list`。

## Driving it with kui.mjs

前置：`$KUI doctor` 全 OK。还没有 `drive` 流程：`$KUI shot period-strip` 截图，交互用 Playwright：

- `getByTestId('period-main')` 里 `button[aria-label^="上午"]` 点一下，`aria-expanded` 变 true，下面出「展开：上午……」一行。
- `getByTestId('period-live')` 里第三个按钮 `aria-disabled="true"`，点了下面不出「展开」。
- `getByTestId('period-narrow')` 里 `.k-period-range` 的计算样式 `display: none`。

## Gotchas

- 没读数的格用的是 aria-disabled 不是 disabled：Playwright 的 `click` 照样能点，断言要看点完状态没变。
