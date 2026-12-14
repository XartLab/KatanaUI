// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 3870,
  id: 'rule-builder',
  group: 'blocks',
  cardHeight: 760,
  title: 'RuleBuilder 规则构建器',
  summary:
    '告警、风控、选股条件、自动化触发共用的「条件树 + 动作」编辑器。WHEN：每条条件是字段（分组下拉）、运算符（随字段类型变：数值有 > ≥ < 区间 上穿 下穿，枚举有 是 / 任一 / 都不是，文本有 包含）、值（数字带单位、区间、选项、多选成标签；数值运算符可用链接钮换成另一个字段，如「收盘价 上穿 MA20」）；条件可组成组，组内 And / Or 点连线上的小标签切，最多嵌套 3 层（schema.maxDepth 改）；调用方可给锁定的起始条件（锁图标，不能删、不能拖，只改值），含锁定条件的组整组也删不掉（删除钮灰着并说明原因）；换字段时口径（类型 / 单位 / 选项）不同的值清空重填。THEN：动作分「若为真 / 若为假」两段，动作是类型加若干参数（每个参数有自己的类型与校验，如下单草稿 = 方向 + 数量 + 价格类型），是否必填看 schema.requireActions（默认不必填，选股规则可以只有 WHEN）；「只出草稿」的动作（下单草稿）行上带草稿标，件本身不下任何单。拖把手换序只在自己那一组或那一段里（拖到别处松手不动），Alt+↑↓ 同样；撤销重做存整份快照。值校验：必填、数值范围、区间次序、选项存在、引用、空组、动作缺参数，错的行红框、原因写在行下并接 aria-describedby。顶行把整棵规则回读成一句话，模板由调用方给；有问题时顶行状态是按钮，点了全部标红并把焦点移到第一个出错的格子。受控 value 换成另一份规则时撤销栈与「改过的行」清零。整份规则是纯 JSON `{ when, ifTrue, ifFalse }`（受控 value / onValueChange；键不叫 then / else，带 then 方法的对象会被当成 thenable），纯函数 ruleToText、validateRule 与件共用同一套逻辑。字段、运算符、动作全由 schema 传，件里不带行情与语言。交互与信息结构借自 Jamie Merrill 的「规则构建器」「高级规则构建器」（x.com/Jamie_Merrill，2026-11-24 读两张图，只借交互，皮肤是 Graphite）。评估过 react-querybuilder（MIT）：借了它「组 = 组合方式 + 子节点」的模型形状，代码没引（核心带 redux，缺锁定、引用字段、动作段、组内换序）。演示数据是示例。',
  exports: ['RuleBuilder', 'ruleToText', 'validateRule'],
  propParts: [
    {
      part: 'RuleBuilder',
      note: 'value 受控或 defaultValue 不受控，每次改动 onValueChange 回整份新规则；showIssues 默认只显示改过的行的问题，"all" 全显；headingLevel 设 WHEN / THEN 标题层级（默认 4）。',
    },
    { part: 'ruleToText', note: '纯函数：按调用方的模板把整棵规则回读成一句话；没填的值写 blank。' },
    {
      part: 'validateRule',
      note: '纯函数：返回所有问题（id、code、part，动作参数的问题还带 key）；组件的红框读的就是它。',
    },
  ],
  states: [
    '锁定条件：锁图标代替把手，字段与运算符是文字，只有值能改，没有删除钮。',
    '含锁定条件的组：删除钮 40% 不透明、aria-disabled，名字与 title 写原因，点与 Delete 都不动（Delete 播报原因）。',
    '顶行状态：没问题是 ok 色文字「Ready」；有问题是 warn 色带下划线的按钮，点了全部显示并把焦点放到第一个出错的格子。',
    '出错的行：红边，行下一行 danger 色字写原因；出错的格子（动作的某个参数也一样，按 key 单独标）aria-invalid 并 aria-describedby 指向那一行。',
    '拖动中：被拖的行 50%，目标缝一条焦点色线；拖出所在的组 / 段，光标变 not-allowed，松手不动。',
    '组只有一个成员时没有 And / Or 标签；成员多于一个才画竖线与标签。',
    '没有动作定义（schema.actions 为空）时整个 THEN 不出现。',
    '窄于 520px：连线槽从 44px 缩到 36px，行内的格子换行。',
  ],
  donts: [
    '不要用它做一行平铺、全是「且」的过滤：用 FilterBar。',
    '不要拿它编排有先后的流程（触发 → 动作 → 分支）：用 FlowBuilder。',
    '不要指望它下单：「下单草稿」只是一种动作类型，真下单要调用方在确认后走 OrderTicket。',
  ],
  composition:
    'RuleBuilder\n  头（回读一句话（有名字的 group） · 状态（有问题时是按钮） · Button 撤销 · Button 重做）\n  WHEN（role=group，标题 headingLevel）\n    组：（嵌套组头：把手 · 标题 · 删除）· 树（ul 行 li：把手 / 锁 · 字段 Select · 运算符 Select · 值 · 删除；行下写错误）· And / Or 按钮 · Button 加条件 · Button 加组\n    值：数字框（单位）/ 区间两个数字框 / 选项 Select / 标签 + 勾选列表 / 文字框 / 引用字段 Select 与链接钮\n  THEN（role=group，有动作定义才出现）\n    若为真 / 若为假：标签 · 动作行（把手 · 类型 Select · 各个参数（连接词 + Select / 数字框 / 文字框）· 草稿标 · 删除）· Button 加动作\n  键位说明（aria-describedby）· 播报',
  keys: [
    ['Tab', '依次走把手、字段、运算符、值、删除，再到每组的「加条件」「加组」'],
    [
      'Alt+↑ / Alt+↓',
      '行内任一格上（含下拉触发器：只挪行，不开下拉）：在自己那一组（或那一段）里上挪 / 下挪；锁定条件前面挪不进去',
    ],
    [
      'Delete / Backspace',
      '在把手上：删这一行，焦点去它前面那一行（没有就到「加条件」）；锁定条件没有把手；含锁定条件的组不动并播报原因',
    ],
    ['Enter / Space', '在 And / Or 上：切组合方式；在下拉与「加」上：打开列表'],
    ['↑ ↓', '在数字框里：按步长改值（Shift 十倍）；在下拉列表里：移动'],
    ['Ctrl+Z / ⌘+Z', '撤销上一次改动（在文字框里让位给浏览器自己的撤销）'],
    ['Ctrl+Shift+Z / ⌘+Shift+Z / Ctrl+Y', '重做'],
    ['Esc', '拖动中：取消；下拉里：关'],
  ],
} satisfies DocPage
