Added

- **显示器图形件（1990 年代机甲动画的监视器画面，#488）。** `TickRuler`（刻度尺，regular / large）、`CrosshairField`（两条尺之间的十字场：交错双线十字带 α±00 编号，或规整小十字加隔列高线）、`MonitorLabel`（title / counter / status 标签框，signal / ok / alert 语气，可 42ms 一亮一灭）、`ChannelTraces`（通道迹线）、`DistortionContours`（畸变等高线与八位计数）、`SyncBars`（同步条）、`SectorDial`（扇区盘，四角插槽）、`HexFill`（蜂窝填充）、`TitleCard`（明朝压扁 62% 的字卡，card / header / wide）。动的件按帧硬切（83 / 125ms），减少动态效果时静止；颜色只读新加的 `--k-monitor-*` 令牌，字体读 `--font-monitor`、`--font-monitor-data`、`--font-eva`、`--font-eva-caps`（应用要自己装 Antonio、Shippori Mincho B1、Archivo，没装时回退 Barlow Condensed）。高度可用可继承的 `--k-monitor-height` 设。
- **`SegmentCounter` 的 `shape` 收预设名。** `shape="lcd"`（灰底黑段）与 `shape="emissive"`（黑底绿段），几何照 EVA 读数量出的数；原来传对象的写法不变。
