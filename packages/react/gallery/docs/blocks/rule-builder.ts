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
  guidance: {
    aliases: ['Rule Builder', 'Query builder', 'Condition builder', 'Advanced rule builder', '规则构建器', '条件树'],
    use: [
      '告警、风控、选股条件、自动化触发要「条件树 + 动作」：WHEN 里嵌套 And / Or，THEN 分若为真 / 若为假。',
      '字段、运算符、动作全由 schema 给：数值字段配 > ≥ < 区间 上穿 下穿，枚举配 是 / 任一 / 都不是；要比另一个字段（收盘价上穿 MA20）给运算符 allowRef。',
      '起始条件不许用户删（比如「市场 是 A 股」）就给 locked: true，它会固定在组首、只改值。含锁定条件的组（任意深度）整组也删不掉：删除钮 aria-disabled 灰着，名字与 title 写明原因，点它与在把手上按 Delete 都不动（Delete 会播报原因）；不是只删非锁定的那部分，免得一次删除留下半个组。要删先去掉那条锁定条件。',
      '换字段时值怎么办：类型、单位、枚举选项都相同才保留（收盘价 → MA20）；口径不同的清空要求重填并播报（成交额 5 亿 → 换手率，5 亿不能悄悄变成 5%；板块 → 市场）；引用另一个字段的值一律清掉。只换运算符照旧保留同口径的值。',
      '动作的参数在定义里写 params 数组：每个参数有 key、类型（选项 / 数字 / 文本）、各自的校验（必填、数字范围、选项存在）与可选的连接词、单位；值存在 RuleAction.params[key]。例：生成下单草稿 = 方向（买 / 卖）+ 数量（1–100 手）+ 价格类型（前面连接词「按」）。回读模板 action(label, params) 拿到每个参数的文字与连接词。',
      'THEN 是否必填看 schema.requireActions，默认 false：选股规则可以只有 WHEN；设 true 则「若为真」至少要一个动作，缺了在该段下报错。',
      '受控的 value 换成另一份规则（不是自己刚写出去的那份，按引用或内容相同判断）时，撤销栈与「改过的行」一并清掉，旧文档的历史不会带进新文档；换文档后点「撤销」不会跳回上一份。',
      '层数上限默认 3（根组算 1），要改写 schema.maxDepth；到了上限「加组」不再出现。',
      '存与传用整份 JSON（value / onValueChange）；保存前调 validateRule，空数组才算过，件里的红框读的是同一份。',
      '「下单草稿」这类动作在定义里标 draft: true，行上带草稿标；真下单由调用方在人确认后走 OrderTicket。',
      '回读那一句的文案模板由调用方给（RuleTextTemplates），换语言只换模板与 labels。',
    ],
    avoid: [
      '一行平铺、全是「且」的筛选用 FilterBar。',
      '有先后的流程（触发 → 动作 → 分支）用 FlowBuilder。',
      '只有一两个固定条件时直接放两个 Select，别上整棵树。',
    ],
    a11y: [
      '每行的把手是带名字的按钮（名字写这一行的内容），aria-describedby 写键位：Alt+↑↓ 挪、Delete 删；挪完焦点留在把手上，结果在 aria-live 里播报「挪到第几 / 共几」。',
      '锁图标是 role=img 并带名字；锁定行的字段与运算符是文字，不是不可用的控件。',
      '出错的格子 aria-invalid，aria-describedby 指向行下那句原因；区间的两个框各自标红、动作的各个参数各自标红；顶行状态写问题个数。',
      '有问题时顶行状态是按钮（名字写明点了会怎样）：点它把全部问题显示出来，并把焦点移到阅读次序里第一个出错的格子（参数、值、字段，或空组的「加条件」、没有动作时的「加动作」）；没问题时只是文字。',
      '拖动只是指针的快捷方式：键盘用 Alt+↑↓，两者走同一个模型函数，同样不跨组。Alt+↑↓ 落在下拉触发器上时只挪整行、不打开下拉（触发器自己拦掉，Radix 默认会当成「打开」）；不带 Alt 的 ↑↓ 照常开下拉。',
      'And / Or 是按钮，读屏名写「用 And 组合；切到 Or」，切完播报；每个组（含根组）是带名字的 role=group，名字写条件数与当前的 And / Or（labels.group、labels.rootGroup），切了组合方式名字跟着变。',
      '顶行回读那一句不能把名字挂在 <p> 上（aria-label 在段落上读屏不认）：外面包一个 role=group，用不显示的文字（labels.readback）做名字，aria-labelledby 指过去。',
      'WHEN 与 THEN 两段是带名字的 role=group，不是 region：一页放几份构建器时同名的「WHEN」「THEN」不会成为重名的 landmark（axe landmark-unique）。',
      '两段标题的层级用 headingLevel 设（默认 4，若为真 / 若为假低一级）：放在 h1 页标题下用 2，放在 h2 小节下用 3，别让层级跳着走（axe heading-order）。',
      '空组在回读里占位（labels 模板里的 blank），不会悄悄消失；删掉行再加，新行不继承旧行的「改过」标记，不会一上来就红。',
      '标签式多选：每个标签有「移除 xx」按钮，「加」开可搜索的勾选列表（焦点圈在里面，Esc 回到「加」）。',
      '全部文案（含错误原因、播报）由 labels 给；颜色之外，错误还有文字，红边不是唯一线索。',
    ],
  },
} satisfies DocPage
