# 更新日志

写给用组件库的人（KATANAview 与别的项目）看：升级之后能多做什么、哪里的行为变了、要不要改调用。
格式照 Vela 的更新日志规则（#398）：新的在上；发过的版本那一段不再改，新改动只写进 `[Unreleased]`，发版时把它改成版本号；
每段只放有内容的 `Added` / `Changed` / `Fixed`；破坏性改动在条目里写 _（Breaking：改了什么，怎么改）_；不写内部模块名与重构、测试、CI。
0.6.0 及更早的改动见 git 历史与当时的发版 PR（#259、#298），这里从 0.6.0 之后记起。

## [Unreleased]

### Added

- **雷达图 `RadarChart`。** N 条轴、可叠一个对照多边形；某条轴缺数时在那里断开；容器窄于 240px 或轴少于 3 根时改成一排条形读数。
- **点阵场 `DotField`。** 一个引擎画所有点阵动效，带预设与图案。
- **行情场景库 `@katana-ui/react/scenarios`。** 带种子、结果确定的编造行情：A 股封涨停、跌停打开、停牌复牌、跳空、集合竞价、带 ST 的长名字，加密的极小价格、无成交、放量等。`scenario(id, { seed })` 取一份，拿去压自己的面板。
- **减少动态效果的开关 `MotionPreference`。** 三档：`full`（默认，不看系统）、`reduce`、`system`（跟系统设置）。减少时弹簧退成 120ms 的淡入与位移，功能不变。

- **实验出口 `@katana-ui/react/labs`：图表自适应解释。** `useAdaptiveExplain` 按用户的反馈调整解释到哪一层（只有图、标注、一句结论、口径）和标注多密；默认关着，学到的只存在用户本地，不回传。接口会改，不承诺兼容。

### Changed

- **弹层、折叠、页签的进出场有了方向感。** 弹层从触发它的地方出来、关上时回到那里；浮层升起时底层略往后退；折叠推开下面的内容，中途可以打断；页签切换按方向滑动。
- **按下统一成下沉 2px。** 有底色的按钮下沉并去掉顶边高光，ghost 只下沉，图标按钮与链接不沉。
- **配色去掉泥土黄。** Console 主题的灰阶改成中性灰，警示色从土黄换成镉黄 `#eebd30`。自己写死过旧色值的覆盖样式要改成读 token。
- **A2UI 目录升到 @a2ui 0.17，跟 v1.0 草案改字段名。** `@katana-ui/react/a2ui` 的可选依赖 `@a2ui/react`、`@a2ui/web_core` 从 0.15.0 升到 0.17.0（写死版本）；`zod` 仍是 3.25.76，别升 zod 4（a2ui 0.17 运行时读 zod 3 的内部结构）。
  - _（Breaking：表单件的检查字段改名。）_ `KatanaButton`、`KatanaCheckbox`、`KatanaCombobox`、`KatanaDateRangePicker`、`KatanaDateTimeInput`、`KatanaDecimalField`、`KatanaNumberInput`、`KatanaPasswordInput`、`KatanaSelect`、`KatanaSlider`、`KatanaSwitch`、`KatanaTextField` 的 `checks` 改成 `@checks`，目录 JSON（`public/a2ui/katana/v1.json`）同步改了。智能体的 payload、提示词里的示例、生成 payload 的代码、测试夹具都要把这 12 个件上的 `checks` 换成 `@checks`；用自己的 zod 去取 `CommonSchemas.Checkable.shape.checks` 的也要换成 `shape['@checks']`。过渡期：0.17 的运行时还认旧名 `checks`（双读），但同一个件上两个名字同时写会被拒（`cannot specify both '@checks' and legacy 'checks'`），旧名迟早会被上游去掉，别再写。
  - _（Breaking：@a2ui 0.17 带进来的、智能体看得到的变化。）_ 检查里的 `regex` 只收 A2UI 的可移植子集（不能用 lookbehind、反向引用、命名组、`\p{...}`，模式最长 256 个码点，嵌套或重叠的无界量词被拒，被检值超过 4096 个码点算不通过）；`length`、`numeric` 至少给一个上下限；函数调用多写未声明的参数被拒；`DynamicBoolean` 属性（如 `disabled`、勾选框与开关的 `value`）按规范转成布尔：只有 `true` 或字符串 `"true"`（不分大小写）、非零数才是真，`null`、缺值、别的字符串都是假；`agentOnly` 的函数不能绑进组件。
  - 目录 JSON 里每个组件不再带 `unevaluatedProperties: false`（上游 0.16 起照已发布的 v1.0 目录这样写），按目录 JSON Schema 校验的一方不会再因多余字段报错；组件自己的 zod schema 仍是严格的，多写字段在渲染时照旧被拒。
  - 宿主要留意：智能体在组件上写的 `@accessibility`，`live`、`hidden` 现在落在 `<a2ui-react-*>` 宿主元素上（`hidden` 同时设 `inert`），`label`、`description` 落在宿主的 `role="group"` 上（Katana 件暂时没有把它转给里面的输入框，输入框的名字仍取自件自己的 `label`）；基础目录并进来的 Row、Column、List、Card、Tabs、Divider、Text 不再把读屏名写在 `<a2ui-basic-*>` 宿主的 `aria-label` 上，改写到里面的语义元素（Row、Column 的宿主带 `role="group"`），按宿主 `aria-label` 取节点的测试要改成按角色与名字取；`MessageProcessor.dispose()` 现在会把所有 surface 一起销毁，要读 surface 的状态须在它之前读。
