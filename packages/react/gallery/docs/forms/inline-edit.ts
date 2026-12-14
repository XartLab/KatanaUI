// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 710,
  id: 'inline-edit',
  group: 'forms',
  cardHeight: 260,
  title: 'InlineEdit 原地改名',
  summary:
    '读得多、改得少的短字段（自选分组名、布局名、策略名、预警名）原地改：点一下字变成同样大小的输入框，光标落在点的那个字上（键盘激活是全选）；Enter 保存、Esc 放弃、点到外面也保存。保存是乐观的：字先换成新值，onSave 的 Promise 落定后打一个勾；reject 就退回上次存下的值，框下说为什么并给「重试」。字体字号都继承外面，as 让标题仍是标题。改自 Arc inline-edit（MIT），只做单行。',
  exports: ['InlineEdit'],
  propParts: [
    {
      part: 'InlineEdit',
      note: '静止时是一个 button（读屏名「label: 值」，描述是 labels.editHint），编辑时是 input（读屏名 label）。保存结果在 role=status 的屏外区播报。value 是存下的值：外面改了它，没在编辑或保存时直接换上。',
    },
  ],
  states: [
    '静止：透明边，悬停给按钮的悬停底，右边淡出一支铅笔。',
    '编辑：输入框的皮，宽度跟着字长；右边是保存与取消两个图标钮。',
    '校验不过：红边，框下写原因，留在编辑态。',
    '保存中：字已是新值，右边转圈（只有加载才转）。',
    '已保存：右边一个绿勾，1.8 秒后收起（Arc 的时长）。',
    '保存失败：退回上次的值，右边红色叹号，框下说明并给「重试」。',
    '禁用：只显示字，没有铅笔。',
  ],
  donts: [
    '几个字段要一起存时不要用它：用表单和一个提交按钮。',
    '不要拿它改价格、数量这类下单参数：那些用 NumberInput，改完要经下单确认。',
    '长段描述不要用它：现在只做单行。',
  ],
  composition:
    'InlineEdit\n  div.k-inedit\n    as（span / h1–h4）\n      button（静止）或 span.k-inedit-field（编辑：镜像字 + input）\n      span.k-inedit-slot（铅笔 / 保存与取消 / 转圈 / 勾 / 叹号）\n    p.k-inedit-message（校验或失败，失败带「重试」）\n    span.sr-only × 2（编辑提示、role=status 播报）',
  keys: [
    ['Enter / Space', '静止时：进编辑并全选'],
    ['Enter', '编辑时：保存（输入法组字时不算）'],
    ['Esc', '放弃，字回到原样，焦点回到字上'],
    ['Tab', '焦点离开件就保存'],
  ],
  guidance: {
    aliases: ['Inline edit', 'Editable label (Salt)', 'Click to edit', '原地编辑', '原地改名'],
    use: [
      '读得多、改得少的单个短字段：分组名、布局名、策略名、预警名。',
      '标题本身就要能改的地方（as="h2"）。',
      '进出编辑旁边不挪（#352）：右边图标位定宽 42px（编辑时两颗 20px 按钮 + 2px 缝，铅笔、转圈、勾、叹号、禁用的空位同宽），输入框宽度只跟镜像字走。',
      '报错怎么出现：校验不过与保存失败的话就地浮在字下方 2px（绝对定位、危险色浅底，--dur-hover 淡入），不占排版、不推下面的东西。',
      '失焦即保存，编辑中被卸载（条件渲染、树上点了另一项）与失焦一致：草稿与原值不同、校验也过就补调一次 onSave，草稿不丢；组字中被卸载用组字前已确认的文字；卸载后看不到保存结果，onSave 失败也只能吞掉，要处理失败的调用方别在编辑态卸载它。',
    ],
    avoid: ['几个字段一起存用表单。', '下单参数用 NumberInput。'],
    a11y: [
      '组字中的 Enter（选字）与 Esc（取消候选词）不触发保存与放弃（isComposing 或 keyCode 229）。',
      '静止时是原生 button，读屏名「label: 值」，描述是 labels.editHint；Enter 或空格进编辑并全选。',
      '编辑时 input 的读屏名取 label；校验不过 aria-invalid，并指到框下的原因。',
      '保存中、已保存在 role=status 的屏外区播报；失败的说明与「重试」按钮浮在框下，看得见。',
    ],
  },
} satisfies DocPage
