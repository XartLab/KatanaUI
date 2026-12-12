# 更新日志

写给用组件库的人（KATANAview 与别的项目）看：升级之后能多做什么、哪里的行为变了、要不要改调用。
格式照 Vela 的更新日志规则（#398）：新的在上；发过的版本那一段不再改，新改动只写进 `[Unreleased]`，发版时把它改成版本号；
每段只放有内容的 `Added` / `Changed` / `Fixed`；破坏性改动在条目里写 _（Breaking：改了什么，怎么改）_；不写内部模块名与重构、测试、CI。
0.6.0 及更早的改动见 git 历史与当时的发版 PR（#259、#298），这里从 0.6.0 之后记起。

## [Unreleased]

### Added

- **`SentimentCycle` 加 `fill`，`SmallMultiples` 加 `fit`。** `fill` 让情绪周期在定高的看板格子里撑满高度：走势区吃掉读数与小线图以外的高，小线图跟着长到 48px；`fit` 让张数少于一行能放下的数时把各张拉宽铺满，默认仍留空位、各行同宽。

- **拓展动效 21 件。** 背景：等高线场 `ContourField`、图表地面 `ChartGround`、流体渐变 `FluidGradient`；文字：段码计数 `SegmentCounter`、几何标题 `GeometricTitle`；转场：斜切 `SlashWipe`、卡片离场 `CardExit`、拖拽重排 `DragRipple`；效果：冲击波环 `ShockwaveRing`、锁定框 `TargetLock`、滚动卡片 `ScrollCards`、点阵出图 `DotReveal`、像素生长 `PixelGrow`、生成图加载 `ImageLoading`；表面：景深环 `DepthRing`、书页卡 `BookCard`、消息气泡 `MessageBubble`、拟物按压 `TactilePress`、图标动效卡 `IconMotionCard`、连续圆角 `ContinuousCorners`、液态玻璃 `LiquidGlass`。会动的都跟动效驱动层的时钟走（`freezeMotion()` 能定格、`stepMotion()` 能一帧帧走），减少动态效果时直接到终态；纯 CSS 过渡的几件（段码逐段、卡片离场、按压、拖拽让位）不跟定格。
- **动效驱动层出口 `@katana-ui/react/motion-driver`。** 组件库里的 anime.js、GSAP、dotLottie、motion 都由同一个时钟推：在自己的测试里 `freezeMotion()` 定格整个动效系统、`stepMotion(16)` 一帧一帧走、`resumeMotion()` 继续；另有动效令牌导出（`toAnime` / `toGsap` / `toCss`）、轨迹比对 `traceTrajectory` / `compareTrajectory` 与容差常量。
- **雷达图 `RadarChart`。** N 条轴、可叠一个对照多边形；某条轴缺数时在那里断开；容器窄于 240px 或轴少于 3 根时改成一排条形读数。
- **点阵场 `DotField`。** 一个引擎画所有点阵动效，带预设与图案。
- **行情场景库 `@katana-ui/react/scenarios`。** 带种子、结果确定的编造行情：A 股封涨停、跌停打开、停牌复牌、跳空、集合竞价、带 ST 的长名字，加密的极小价格、无成交、放量等。`scenario(id, { seed })` 取一份，拿去压自己的面板。
- **新鲜度徽标 `FreshnessBadge`、序列导航 `SequenceNav` 与 `useNow`。** `FreshnessBadge` 用一盏灯加「n 秒前」说数据新不新，窄处可传短文案、再窄只留灯，详情卡写来源与读取时刻；`SequenceNav` 是「上一只 · n / N · 下一只」，到头停住不循环，计数变宽时按钮不挪位；`useNow` 给这类读数一个共用的秒级时钟。
- **减少动态效果的开关 `MotionPreference`。** 三档：`full`（默认，不看系统）、`reduce`、`system`（跟系统设置）。减少时弹簧退成 120ms 的淡入与位移，功能不变。

- **实验出口 `@katana-ui/react/labs`：矢量动画 `LottieAnimation`。** 播设计师交付的 Lottie / dotLottie 动画，跟库里别的动效同一个时钟（可一起定格、按帧走）；减少动态效果时停在最后一帧。wasm 默认从 CDN 取，用 `setLottieWasmUrl` 指到自己打包的那份。运行时选型未定，接口会改。

- **实验出口 `@katana-ui/react/labs`：图表自适应解释。** `useAdaptiveExplain` 按用户的反馈调整解释到哪一层（只有图、标注、一句结论、口径）和标注多密；默认关着，学到的只存在用户本地，不回传。接口会改，不承诺兼容。

### Changed

- **动效全部走令牌曲线，motion 不再用物理弹簧（#415）。** `snappy` / `gentle` / `settle` 现在是 `{ type: 'tween', duration, ease }`：同一组弹簧参数解析出的曲线与时长（333 / 497 / 783ms），与 CSS 的 `--ease-*` / `--dur-*`、anime、GSAP 同一条，所以 `freezeMotion()` 定格后继续不再跳。手感变化：从静止起几乎一样；被打断时（悬停移开、展开到一半又收起）从当前位置按新目标重新起算，不再带着原来的速度冲一下，掉头更干脆。跟指针、跟滚动的件（磁吸按钮、倾斜卡片、视差、滚动进度、刻度尺等）与滑动关机的松手仍接速度，用新导出的 `carry(名)`。`DynamicIsland` 的 `bounce` 不再生效。_（Breaking：`snappy` / `gentle` / `settle` 不再带 `stiffness` / `damping` / `mass` / `restDelta`，要参数的直接读 `@katana-ui/tokens/motion.tokens.json`；拿它们配 `useSpring` 的改成 `useFollowValue(源, carry('settle'))`——不要配普通的 `settle`，motion 的跟随会把秒当毫秒、等于不平滑。）_
- **弹层、折叠、页签的进出场有了方向感。** 弹层从触发它的地方出来、关上时回到那里；浮层升起时底层略往后退；折叠推开下面的内容，中途可以打断；页签切换按方向滑动。
- **按下统一成下沉 2px。** 有底色的按钮下沉并去掉顶边高光，ghost 只下沉，图标按钮与链接不沉。
- **`RansomNote` 与 `ScrollRevealParagraph` 换了动画引擎，样子与接口不变。** 前者改用 anime.js（飞入走 snappy 令牌的弹簧曲线），后者改用 GSAP ScrollTrigger；依赖里多了 `animejs`、`gsap`、`@lottiefiles/dotlottie-web`，升级后要重新 `pnpm install`。
- **配色去掉泥土黄。** Console 主题的灰阶改成中性灰，警示色从土黄换成镉黄 `#eebd30`。自己写死过旧色值的覆盖样式要改成读 token。
