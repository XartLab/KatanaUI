---
name: katana-dots
description: 用 @katana-ui/dots（或 @katana-ui/react 转出的 DotField）给界面加点阵动效：加载、连接交易所、同步、Agent 在想、行情在流、实时心跳、进度、完成 / 出错、站牌文字。要挑预设、写自定义图案、把动效存成 JSON、或给点阵截图时用。
---

# Katana Dots

点阵动效引擎：29 个图案 × 7 种布局 × 8 种点形，14 个预设。文档站在本包 `site/`（`pnpm --filter @katana-ui/dots dev:site`）。

## 先挑预设

| 状态 | preset |
| --- | --- |
| 小的不定长等待 | `loading` |
| 空闲、待命 | `idle` |
| 连交易所、建连接 | `connecting` |
| 同步、回补数据（没有百分比） | `syncing` |
| Agent 在想 | `thinking` |
| 行情 / 输出在流 | `streaming`（有电平传 `level`） |
| 对方在输入 | `typing` |
| 实时、健康心跳 | `live` |
| 有真实百分比 | `progress` 或 `progress-ring`，加 `value`（0 到 1） |
| 成功 | `done` |
| 失败 | `error` |
| 一行短讯、时钟 | `departures`，加 `text` |

```tsx
import { DotField } from '@katana-ui/dots/react' // 或 '@katana-ui/react'

<DotField preset="connecting" label="连接交易所" />
<DotField preset="progress" value={0.62} label="回补历史数据" />
```

状态机：同一个盘只换 preset（或 pattern），引擎按 `morph` 换场（wave 默认 / implode / sweep / dissolve / flow / none，约 0.5 秒，gentle 令牌的时长）；label 跟着状态改。第一次出现可加 `enter`；不用了先 `active={false}` 退成全暗，约 0.5 秒后再卸载。

## Agent 状态

`<DotAgent status="thinking" label="在想" detail="…" />`：14 种状态（idle、listening、thinking、planning、searching、reading、running、writing、awaiting、queued、retrying、done、error、cancelled），`variant` 有 icon / pill（默认）/ card，卡片可带 `steps`（done / active / pending / failed）与 `elapsed`。
状态跟 Agent 真实在做的事走：工具调用分开报 searching / reading / running，输出报 writing；awaiting 与 error 会把描边换成状态色。多个 Agent 各给不同 `seed`。

## 读数与身份

- `<DotNumber value={formatted} width={9} />`：跳动的读数，变了的位先解码再按涨跌色亮 0.6 秒；格式化由调用方做，width 定成最长字数。
- `<DotIdenticon id={bot.id} size={20} />`：按 id 生成对称图形与颜色，给 bot / 策略 / 账户当头像。
- `<DotField pattern="calendar" cols={52} rows={7} data={dailyPnl} />`：日历热力，一列一周。
- `<DotCountdown until={ts} total={ms} caption="资金费" label="…" />`：倒计时环，最后一成告警色，到点打勾。

## 当图标放进界面

最常见的用法：放进胶囊、按钮、列表行、读数里。给 `height`（14–18，跟正文行高一致），点距按高度算；小图标列行取 5 或 7，点边给点距的八成（`size`），不然只剩一层雾。
按钮里等待用 scan / spinner，完成 check，失败 cross，字与 aria-busy 跟着状态换。文档站「放进界面里」有 10 个现成写法（Agent 状态胶囊、按钮等待、刷新、导入回补、交易所延迟、服务状态、交易所连接、延迟环、Agent 在输入、回补进度条）。

## 外观

`look` 一行换显示器风格：signature（默认，工作台里一律用它）、led-red / led-amber / led-green、vfd、nixie、lcd、e-ink、crt、neon、stadium、blueprint、halftone、mosaic、braille。
带底板的外观会给根元素加背景、内边距、圆角；显式属性盖掉外观（`look="led-red" tone="ok"` 是绿色 LED）。实物显示器的颜色写成 `var(--k-dot-*, 兜底色)`，主题可覆盖。
待机页、晨报、营销页、文档插图才换外观；工作台的数据面不换。

## 直接喂数据

| 要表达 | 写法 |
| --- | --- |
| 盈亏、涨跌这类有正有负的序列 | `pattern="bars" data={series}`（负数自动用跌色） |
| 价格、净值走势 | `pattern="line" data={series}` |
| 相关性、热力 | `pattern="matrix" data={grid} range={[-1, 1]}` |
| 一组连接 / bot / 数据源的健康 | `pattern="wall" items={[{ status: 'ok' \| 'info' \| 'warn' \| 'danger' \| 'idle' \| 'off', flash }]}`，flash 每加一闪一下 |

只用在角标、卡片、晨报这种「一眼看趋势」的地方；要读数的用图表。wall 的 label 写汇总（几路正常、几路出错）。

## 其他玩法

- `interactive`：指针波纹，给待机页、空状态。
- `useDotSequence(steps)`：演示与引导的时间线；真实流程按真实状态换 preset。
- `imageToGrid(img, cols, rows, { dither: 'floyd' })` → 喂给 `matrix`：logo、桌宠变点阵。

## 规矩

- `label` 必填。没有 value 时是 role=status，有 value 时是 progressbar。
- 颜色用 `tone`（neutral / accent / info / ok / warn / danger）或 `color="var(--token)"`；不写死颜色值。
- 不改默认的点边 4 与点距 6 来放大：要大就加 `cols` / `rows`。
- 别放进数字、行情、表格里当装饰；一屏同时在动的不超过五六个。
- 3×3 的按钮内转圈用 GridLoader；Agent 六态与语音用 MatrixOrb（都在 @katana-ui/react）。

## 自己写图案

```ts
import { definePattern, hash01 } from '@katana-ui/dots'

// 定义在组件外。at 返回 0 到 1；still 是减少动态时停的那一秒。
const twinkle = definePattern({
  still: 0.5,
  at: (cell, t, input) => (hash01(cell.ix, cell.iy, input.seed) < 0.1 ? 0.5 + 0.5 * Math.sin(t * 6) : 0),
})
```

格子的坐标：`u / v`（盒内 0 到 1）、`nx / ny`（中心 0、短边边缘 ±1）、`r`、`a`（正上方起顺时针 0 到 1）、`k`（沿布局路径 0 到 1）、`ix / iy`。要状态就写 `tick`，状态放在 `run` 里。

## 存成 JSON

`toPresetJson(config)` 写、`fromPresetJson(json)` 读（不合规抛错，消息说哪一项）。自己写的图案存不进去。

## 不用 React

```ts
import { createDotField } from '@katana-ui/dots'
const field = createDotField(canvas, { pattern: 'radar', layout: 'ring', shape: 'square', cols: 11, rows: 11 })
field.update({ pattern: 'check' })
field.destroy()
```

## 截图稳定

随机图案给固定 `seed`；用假的 requestAnimationFrame / performance.now 走固定帧数再截（KatanaUI 的 `withFrameClock`）。prefers-reduced-motion 下每个图案停在固定的一帧。
