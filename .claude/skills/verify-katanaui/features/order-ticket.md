# OrderTicket 下单面板

买卖共用输入框，分别按各自的入场价检查退出条件，文档站把提交的订单回显在面板下面。

## Sub-features

- `ticket-calc` 按成本、杠杆、手续费算张数与占用，两栏同时更新。
- `ticket-margin-mode` 保证金模式是两项分段（Isolated / Cross）：两项一直看得见，点另一项切过去，再点已选的不取消（kubai 020，#251）。
- `ticket-leverage` 改杠杆：成本框不动，张数跟着变。
- `ticket-issue` 成本超过可用余额：这一栏报错、下单钮禁用，另一栏不受影响。
- `ticket-exits` 开启止盈止损，模板按默认方向填价，方向不符时只禁用对应的开仓钮。
- `ticket-risk` 「Size by → Risk」：按风险额和止损距离算张数；止损在盈利一侧时报错。
- `ticket-submit` 点下单钮：回显 `open buy|sell <张数> @ <价>`。
- `ticket-close` 切到「Close」：钮变成 `Close short` / `Close long`，不显示保证金，下的是只减仓的单。
- `ticket-price` 受控价格（#176）：点示例订单簿一档，第二个面板两栏的价格框都换成这档价，读数按新价重算。
- `ticket-locked` 锁住态（#176）：打开「Trading lock」，第二个面板两个下单钮都禁用，钮下写原因，钮的 `aria-describedby` 指向原因那一行；填的数都留着。

## How to get to it (user POV)

- 文档站左侧目录「积木 → OrderTicket 下单面板」，地址 `#/order-ticket`。
- 演示数据：BTC-USDT-SWAP，一张 0.01 BTC，最新价 60000，可用 250 USDT，默认 100 倍、成本 10 USDT，开平手续费各 0.05%。
- 预览里有两个面板：第一个是「用法」那份最小例子（下面的步骤默认都在它上面）；第二个在「受控价格与交易锁」那一行（`[data-gallery-ticket-controlled]`），左边是示例订单簿，上面一个「Trading lock」开关。

## Driving it with kui.mjs

前置：`$KUI doctor` 全 OK。面板 `section.locator('[data-slot="order-ticket"]').first()`，两栏 `[data-slot="ticket-form"][data-side="buy|sell"]`，栏里的格子都是 `[data-slot="ticket-*"]`，回显是 `section.locator('output').first()`。

- **默认算数。** 打开页。两栏并排；买栏 `ticket-size` 写 `1.51 Cont ≈ 0.0151 BTC`，`ticket-cost` 写 `9.97 USDT`，`ticket-max` 写 `37.87 Cont`；钮写 `Open long` / `Open short`。
- **保证金模式。** 面板顶部一排：左边 `getByRole('group', { name: 'Margin mode' })` 里并排两个钮 `Isolated`（`aria-pressed="true"`）、`Cross`，右边是杠杆框；不需要先点开什么。点 `Cross`：它 `aria-pressed="true"`、`Isolated` 变 `false`；再点一次 `Cross`，仍是 `true`。注意它是按钮组，不是方向键走的一组：键盘用 Tab 到钮、Enter 或空格按下。
- **改杠杆。** `ticket-leverage` 填 `10`。买栏成本框仍是 `10`，两栏张数都变成 `0.16 Cont`；填回 `100` 张数回到 `1.51 Cont`。
- **超可用。** 买栏 `ticket-amount` 填 `300`。买栏 `ticket-issue` 写 `Costs more than the available balance`，买栏下单钮禁用，卖栏下单钮仍可点。
- **开多。** 买栏填回 `10`，点 `ticket-submit`。回显 `open buy 1.51 @ 60000`。
- **止盈止损模板。** 选 `Scalp · TP 1% / SL 0.5%`，检查止盈 60600、止损 59700，两个框下提示卖出方向有误，买入可提交。
- **按风险算。** 止损选盈亏额并填 10，切到风险时框应清空，补上有效止损后才可按风险提交。
- **平仓。** 切到平仓时数量为空，填 2 张可平仓，回到开仓恢复原金额。
- **点价回填。** 在 `[data-gallery-ticket-controlled]` 里点 `[data-slot="book-row"][data-price="60002"]`。第二个面板两栏的 `ticket-price` 都是 `60002.0`，`[data-gallery-ticket-picked]` 写 `Picked 60002.0`；再在买栏价格框打字，只有买栏变。
- **交易锁。** 同一处点 `getByRole('switch', { name: 'Trading lock' })`。第二个面板两个 `ticket-submit` 都禁用、带 `data-locked`，钮下 `ticket-locked` 写 `Trading lock is on: unlock it in the status bar`，钮的 `aria-describedby` 等于那一行的 `id`；关掉开关，钮恢复可点、原因行消失。
- **证据。** `$KUI drive order-ticket`：七步七张截图，`order-ticket-default.aria.yml` 是默认状态整个面板的 ARIA 快照（点价回填与交易锁两步还没进流程脚本，照上面两条手驱）。

## Gotchas

- 下单面板只把单交给调用方（`onSubmit`），不连任何交易所；文档站里「下单」唯一能观察的结果就是面板下面的回显，回显没出来就算没下成。
- 数量模式和开平仓各自保存草稿，退出单位变化时清空对应框。
- 下拉框（`Exit template`、`Size by`）的选项渲染在面板外面的弹层里：选项用 `page.getByRole('option', …)` 找，不要在 `section` 里找。
- 演示的控件名取英文标签，止盈止损方向或换算错误在框旁显示中文。
- 张数按 `lotSize` 向下取整（0.165 → 0.16），断言写到两位小数，不要用自己算的浮点数比。
- 「Close」页签切过去以后不会自己切回来；同一个上下文里接着验开仓，先点「Open」。
- 页上有两个 `[data-slot="order-ticket"]`：验第一个用 `.first()`，验受控价格与交易锁要先限定在 `[data-gallery-ticket-controlled]` 里。点档不切委托类型：第二个面板停在 `Market` 时价格框写 `Market`，换回 `Limit` 才看得见回填的价。
