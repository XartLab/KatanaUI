# IntradayChart 个股分时与 CandleChart 日 K

一只股票的两张小图（#536，搬自 KATANAview #2986 的个股预览与 #2981 的自选小图列）。分时：昨收虚线、以昨收为轴心对称的纵轴、基准上下两色的面积、均价线、量柱、上下沿的价与涨跌幅、A 股时段刻度。日 K：蜡烛、MA5 / 10 / 20、均线读数行、区间最高最低价、量柱。两件都有表格行内用的 `variant="compact"`（24–32px）。

## Sub-features

- `hover-readout` 在图上移动鼠标：竖线（分时还有吸附点）跟着走，LCD 读数框出来；光标在右半边时框在左半边，光标在左半边时框在右半边，框不盖住光标。
- `keyboard` Tab 聚焦绘图区，← → 一格、Shift 三格、Home / End 到头尾、Esc 收起；读数经 `aria-live` 读出。
- `updown` 红涨绿跌（`data-updown="cn"`）与绿涨红跌（`intl`）两套：上涨面积、涨的蜡烛、上沿的字用涨色，切换后互换。
- `limits` 给了涨跌停价：分时上下各一条涨跌停虚线，上下沿写涨跌停价与 ±9.97% 这类幅度。
- `auction` 有 09:15–09:25 的点：左边多一段浅底的竞价段，刻度头上是 09:15。
- `missing` 临时停牌（close 为 null）的分钟：线与面积断开，不连过去；整天没数据画空态（昨收虚线 + 调用方给的字）。
- `compact` 表格行内：28px 行里每格高 24，没有刻度、上下沿的字、量柱，不能聚焦；分时的昨收线、涨跌停线、竞价段照画。
- `resize` 拖窄窗口或容器：svg 的 `width` 属性跟着容器宽度变，线宽与字不变形。
- `worst` 最坏情况示例：空、整天停牌、负价、昨收为 0、8 位小数、一万个点 / 一万根、超长名字、240px 窄。

## How to get to it (user POV)

- 文档站 A 股组：「IntradayChart 个股分时」`#/intraday-chart`，「CandleChart 日 K」`#/candle-chart`。
- 每页的示例从上到下：正常、各状态、两套配色并排、compact 表格（`data-testid="preview-rows"`），最下面是最坏情况。

## Driving it with kui.mjs

还没有流程脚本（手走）；同样的断言在 `browser/cn-preview-charts.browser.test.tsx`（涨跌色、读数框换边、按宽度重画、compact 行高）。前置：`$KUI doctor` 全 OK。

- **读数框换边。** 在第一个示例的 `[data-slot="intraday-plot"]`（日 K 是 `candle-plot`）上，把鼠标移到横向 85% 处：出现 `[data-slot="lcd-tooltip"]`，它的右边小于绘图区中线；移到 15% 处：它的左边大于中线。分时框里有「价」一行，价与涨跌幅同色（涨是涨色）。
- **键盘。** Tab 到绘图区，按 →：读数框落在最后一分钟（日 K 是最新一根）；Home 到第一个；Esc 收起，读数框消失。
- **涨跌色。** 「红涨绿跌 / 绿涨红跌」那一行：左边的上涨面积是红的，右边是绿的；`[data-slot="intraday-area-up"]` 的计算 `fill` 跟所在子树的 `--pnl-up` 同色，且包围盒的下沿不低于 `[data-slot="intraday-base"]`。
- **compact。** `preview-rows` 表格里四行，每行高 ≤ 29px，每个 `[data-variant="compact"]` 高 24、没有 `tabindex`；第一行分时有两条 `.k-intra-limit`。
- **宽度。** 把浏览器窗口拉窄到 700px：第一个分时的 svg `width` 跟着变小，刻度少于 5 个时只剩 09:30、11:30/13:00、15:00。
- **证据。** 每步截图、读数框的包围盒、计算后的填充色、控制台报错清单。

## Gotchas

- 读数框是共用的 LCD 窗（`[data-slot="lcd-tooltip"]`），它的 `data-side` 是相对锚点说的（框在锚点右边是 `right`），锚点放在绘图区的左沿或右沿；判断换边看包围盒，不看 `data-side`。
- 一万根的日 K 只画最后能放下的那些，`[data-slot="candle-bars"]` 里的根数是 floor(宽 ÷ 3)，不是一万。
- 页上有一个 favicon 的 404 控制台报错，不算失败。
