// SPDX-License-Identifier: MIT
// SearchField、TimePicker、ColorPicker、MentionInput（#544）的「怎么用 / 无障碍」。一条一句，写数值和做法。
import type { GuidanceMap } from './types'

const arcPickers: GuidanceMap = {
  'search-field': {
    aliases: ['Search box', 'Search input', 'Filter field', '搜索框', '过滤框'],
    use: [
      '过滤眼前这份列表、表格或树；边打边过滤，给 onSubmit 时回车提交当前词。',
      '两种样子：outline 是独立框（默认）；ghost 无圆角、只画底部分隔线，直接放在列表或浮层的第一行（取自 ELY 0016 SearchField）。',
      '三档高度：sm 26px、md 30px（默认）、lg 36px；放大镜在左、清除钮在右且位置常驻，有字没字框宽不变。',
      '条数、快捷键提示放 trailing，在清除钮左边；禁用时整框按统一透明度变淡，不双重叠加。',
    ],
    avoid: ['跨类别找东西（品种、命令、页面）用 Omnibox 或 CommandPalette。', '从固定候选里挑一个用 Combobox。'],
    a11y: [
      '输入框是 searchbox，读屏名取 label；没给 placeholder 时占位也写 label。',
      '清除钮的读屏名取 labels.clear，不传或空白时不画；框空着或禁用时它是 inert，不进 Tab 序列。',
      'Esc 有字时只清字并拦下来，弹层里要再按一次才关；Enter 与 Esc 在输入法组字时都归输入法。',
      '↓ 进入下方列表第一项，↑ 进入最后一项：优先按 aria-controls 找列表，ghost 未传 aria-controls 时找紧邻下一个兄弟容器；调用方在 onKeyDown 里 preventDefault 可自行接管。',
    ],
  },
  'time-picker': {
    aliases: ['Time input', 'Time select', '时刻选择', '时间框'],
    use: [
      '条件单的触发时刻、定时任务的开跑时刻：只要时分，不要日期。',
      '能直接打不在格上的时刻（09:31），列表只是快捷方式；range.step 定每格几分钟，默认 15。',
      'range.max 早于 range.min 就是跨零点的时段（夜盘 21:00 – 02:30），列表按时段先后排。',
      '范围外的时刻框边变危险色，照样回调，要不要拦由表单定。',
    ],
    avoid: [
      '要日期用 DateTimeInput。',
      '选一段时长（2 小时 30 分）用 DurationPicker。',
      '只有 24 小时制，不写上午下午；时区由调用方在旁边写明。',
    ],
    a11y: [
      '时、分是两个可打字的段，读屏名是「段名, label」；时钟钮的读屏名取 labels.pick。',
      '列表是 listbox，打开时焦点在当前值那一格并滚到正中；当前值不在格上时在它前面最近的一格，时段外的在更近的一端。',
      '选中或 Esc 后列表收起，焦点回时钟钮。',
    ],
  },
  'color-picker': {
    aliases: ['Colour picker', 'Color input', 'Swatch picker', '取色器', '调色板', '颜色选择'],
    use: [
      '图表线、指标、画线工具的颜色：按钮上是色块加 hex，点开调。',
      '回调一律是小写 hex（带透明时 8 位）；面板里的写法在 Hex、RGB、HSL、OKLCH 之间轮换，不影响回调。',
      '给 background（图表底色）就显示对比度：7 以上、4.5 以上、3 以上、不足四档，字由 labels.contrast 给。',
      '给 onSwatchesChange 就能存色，最多 8 个，满了丢最后一个，已有的同色挪到最前；不给就是固定预设。',
      '设置行很窄时传 children={null} 只画色块。',
    ],
    avoid: [
      '给对象分类着色、只能从几种里挑的，用 ToggleGroup 或 Select 列出来，别给整个色域。',
      '涨跌色走主题的配色开关，不让单个件自选。',
    ],
    a11y: [
      '按钮的读屏名是「label 加 hex」；面板打开时焦点在取色面的把手上，Esc 关掉回按钮。',
      '三个把手都是 slider，读屏名与取色面的两个值由 labels 给；存色是 listbox，每格读 hex。',
      '把手是 14px 白圈加外圈深线，压在任何颜色上都看得见；透明处垫棋盘格。',
      '浏览器没有吸管接口时不画吸管钮。',
    ],
  },
  'mention-input': {
    aliases: ['Mentions', 'At mention', 'Tag people input', '提及', '@ 引用', '艾特'],
    use: [
      '备注、复盘、给 Agent 的话里引用品种和策略：值里带着 id，不靠认名字。',
      '同一个 @ 下几类来源各成一组；别的字符开别的来源写 trigger。',
      '候选几百条以内给数组，全市场品种给查询函数（每次最多列 50 行）。',
      '给 Agent 的输入框直接用 AiPromptInput 的 mentions，发出去的字里提及写成 [@名字](类别:id)。',
    ],
    avoid: ['只选对象、不写话的用 TagCombobox。', '名字重复的品种要把代码写进 description，列表里才分得开。'],
    a11y: [
      '编辑框是多行 textbox，读屏名取 label；焦点一直在框里，高亮行走 aria-activedescendant。',
      '候选数由 labels.count 播报；插入与删除提及由 UI SDK 播报，动词目前是英文（Inserted / Removed），改不了。',
      '提及读作「名字 + 类别」，光标一次跨过，退格一次删掉，Ctrl + Z 找回。',
      '输入法组字时的回车不插入也不发送。',
    ],
  },
}

export default arcPickers
