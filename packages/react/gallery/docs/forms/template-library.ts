// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 2620,
  id: 'template-library',
  group: 'forms',
  cardHeight: 420,
  title: 'TemplateLibrary 模板库',
  summary:
    '左边可搜索、分组（我的 / 内置）的模板树，右边详情：标题与正文就地编辑（点即编辑，Esc 取消，⌘↵ 保存）、元信息、复制、「使用模板」。量化里放策略模板、提示词模板、回测配置模板。树是 UI SDK 的 Tree：↑↓ 走、→ 展开、← 收起、Enter 选中；搜索按标题过滤，命中的字高亮，命中的分支自动展开。内置分组只读，只能复制或使用。交互借自 Jamie Merrill 的「保存模板」「Inline editing」。',
  exports: ['TemplateLibrary'],
  propParts: [
    {
      part: 'TemplateLibrary',
      note: '数据（groups）、选中项都是调用方的；保存、使用、复制都只回调 id。onSave 返回的 Promise reject 时正文退回旧值并提示，标题照 InlineEdit 回滚。',
    },
  ],
  states: [
    '搜索：按标题不分大小写过滤；变体命中时留下它的父模板；没有命中的分组整组去掉；全无命中写 labels.noMatch。命中的字加粗加下划线，屏外区播报命中个数。',
    '选中：行上一条左 2px 前景线，不改字重。分组行是小字标题，不可选。',
    '就地编辑：标题照 InlineEdit（Enter 保存、Esc 放弃）；正文点一下变输入框，⌘/Ctrl+Enter 保存、Esc 放弃、点到外面也保存。',
    '输入法组字（isComposing 或 keyCode 229）时，Enter、Esc、⌘↵ 都不触发保存或放弃，搜索框的 Esc 也一样。',
    '内置分组（readOnly）：标题与正文只显示，不可编辑；复制与使用照常。',
    '复制：把「标题 + 正文」写进剪贴板，按钮字变「已复制」1.5 秒；剪贴板拒绝（没权限、不是安全上下文）时按钮字变 labels.copyFailed（同一个 aria-live 播报）并回调可选的 onCopyError(id, error)，不降级到 execCommand；给了 onDuplicate 才有「复制为我的模板」。',
    '保存失败由调用方提示：onSave 抛错或 Promise reject 时，开着的编辑器退回旧值并在正文下写 labels.bodyFailed；编辑中切走模板时没存的正文会在卸载那一刻补存一次；这时编辑器已卸载、失败看不到，所以件另外回调可选的 onSaveError(id, patch, error)，调用方在这里 toast。受控的外部状态改变（程序化换模板、换 groups）时，没存的草稿会丢。',
    '搜索中树可以收起、再展开（每次改搜索词重新全部展开）；清空搜索时把选中项的分组与父模板并进展开集合，选中项不会被藏起来。',
    '没选中：右边写 labels.empty。',
  ],
  donts: [
    '不要在件里存模板：groups 与保存都在调用方，件只回调 id 与改动的那一个字段。',
    '不要把 id 写重：分组与模板、变体的 id 全树唯一，树靠它定位。',
    '不要用它做长文档编辑：正文是纯文本，没有格式。',
  ],
  composition:
    'TemplateLibrary\n  div（左）\n    Input（搜索）\n    Tree > TreeItem（分组）> TreeItem（模板）> TreeItem（变体）\n  div（右）\n    InlineEdit（标题）\n    dl（元信息）\n    正文（button / textarea）\n    Button × 2–3（复制、复制为我的、使用模板）',
  keys: [
    ['↑ ↓', '树里上下走'],
    ['→ / ←', '展开 / 收起，或进子级 / 回父级'],
    ['Enter / Space', '选中这个模板'],
    ['Esc', '搜索框里清空；编辑中放弃修改'],
    ['⌘/Ctrl + Enter', '正文编辑中：保存'],
  ],
  guidance: {
    aliases: ['Template picker', 'Saved templates', 'Prompt library', '模板库', '策略模板'],
    use: [
      '策略模板、提示词模板、回测配置模板：左边找，右边看全文，一键「使用模板」。',
      '内置的放 readOnly 分组，用户要改就「复制为我的模板」（onDuplicate）。',
      '同一模板的几个版本挂在它下面当变体（一层）。',
    ],
    avoid: ['选项是简单的几条，用 Select 或 ListBox。', '要改正文格式（标题、加粗）：这里的正文是纯文本。'],
    a11y: [
      '树是 UI SDK 的 Tree（tree 角色）：↑↓ 走、→ 展开、← 收起、Enter 或 Space 选中；焦点移动不改选中。',
      '搜索框有读屏名，命中个数在 role=status 的屏外区播报；搜索时命中的分支全部展开。',
      '命中的字加粗加下划线，不只靠颜色。',
      '标题的读屏与键盘同 InlineEdit；正文静止时是 button（读屏名「正文: 内容」，描述是 labels.editHint），编辑时是 textarea。',
      'Enter、Esc、⌘↵ 先判输入法组字（isComposing 或 keyCode 229），组字时是选字，不保存也不放弃。',
      '保存被拒绝时正文下的提示是 role=alert；切走模板后看不到的失败经 onSaveError 交给调用方。复制被拒时按钮字换成 labels.copyFailed，同一个 aria-live 播报。',
    ],
  },
} satisfies DocPage
