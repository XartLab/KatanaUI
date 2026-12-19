// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 1140,
  id: 'omnibox',
  group: 'overlays',
  cardHeight: 150,
  title: 'Omnibox 万能框',
  summary:
    '品种、命令、页面、插件、问 AI 的统一入口，IDE 式工作台的主入口：分类页签带计数；空查询列「最近」（可清除）与各类前几条，占位轮播示例查询；选中对象（品种、策略）不直接打开、变成输入框里的标签，结果换成对它的操作，空输入退格删标签回全局；输入像问句时结果收起、右侧提示换成「问 ↵」；高亮行行尾显示回车动作，⌘/Ctrl+↵ 新标签打开；高亮的对象行浮出预览卡；高亮底色在行间滑动。结果异步（AbortSignal）。交互借 Jamie Merrill 的搜索系列（2026-11-24 看的录屏帧），样子是我们的。',
  exports: ['Omnibox', 'OmniboxDialog', 'detectIntent', 'createIntentDetector'],
  propParts: [
    {
      part: 'Omnibox',
      note: '面板本体，可以直接摆进页里。底座是 Command（cmdk），过滤关掉，行的先后照 onQuery 返回的；类别、作用域、最近都能受控。',
    },
    {
      part: 'OmniboxDialog',
      note: 'Dialog 的 bare 皮：顶部 12dvh、宽 min(640px, 100vw−24px)。选中命令、页面与提问后默认关上（keepOpen 留着），对象变成标签时不关；每次打开重新挂载面板。',
    },
    {
      part: 'detectIntent(text, options?)',
      symbol: 'detectIntent',
      note: '默认的意图判定：问号结尾、疑问词开头、「吗 / 呢」收尾、超过 minLength（24）个字或 minWords（6）个词，返回 true。纯函数。',
    },
    {
      part: 'createIntentDetector(options?)',
      symbol: 'createIntentDetector',
      note: '做一个带阈值的判定函数，传给 detectIntent 属性。',
    },
  ],
  states: [
    '空查询：先「最近」（有记录时，可清除），再每类前 perCategory（默认 4）条，多的给一行「显示全部 N」（点它切到那一类的页签）。',
    '有查询：各类分组，命中段加粗提亮；页签上写每类条数；Tab 与空输入里的 ← → 切页签。',
    '作用域：选中对象行后输入框里出标签（带 ×），页签收起，结果是调用方按对象类型给的动作；空输入退格或点 × 删标签。',
    '问句：强意图（问号、疑问词）收起结果区（inert）、右侧写「问 ↵」，回车调 onAsk(文字, 作用域)；只是够长的弱意图要等搜索确实没有结果才收起（长品种名不误判）；问句模式仍在后台搜，有结果时出「改为搜索」（或按 ↓）；没有任何结果时回车也去问。没给 onAsk 或 labels.ask 就不判定。',
    '回车与结果：结果没回来按的回车先记着，结果到了且作用域、查询、页签都没变才生效；换页签、方向键、改字都作废。× 上按 Enter / 空格是删标签。禁用行不亮。',
    '高亮行：底色是一块在行间滑动的元素；行尾 meta 换成回车动作（运行 / 打开 / 查看选项），按住 ⌘/Ctrl 时变「新标签打开」。',
    '预览：高亮的对象行停约 140ms 后，面板右侧（放不下换左侧，都放不下就不出）浮出调用方渲染的预览卡。',
    '输入法组字中：回车、Esc、退格、意图切换、搜索都不触发，组字结束才认最终的字。',
    '动效不跟系统的「减少动态效果」（产品底线，theme/motion.css 头部）：占位只转 1 轮、悬停暂停、输入后消失；高亮滑动与问句收起照常。',
  ],
  donts: [
    '不要在包里写搜索逻辑、行情或文案：onQuery、预览、动作都由调用方给。',
    '不要把必须读到的信息只放进预览卡：它不给读屏读，触屏也没有悬停。',
    '不要拿它换掉 CommandPalette 的「最近的命令」或 SymbolSearch 的市场分段：只要命令用 CommandPalette，只找品种用 SymbolSearch。',
    '不要在 onQuery 里再按页签过滤：页签在本地按 item.category 分、数条数，onQuery 返回各类的结果就行。',
  ],
  composition:
    'OmniboxDialog（Dialog bare）\n  Omnibox（Command）\n    输入行：搜索图标 · 作用域标签（× 按钮）· cmdk 输入框（combobox）· 占位轮播 · 「问 ↵」\n    页签（tablist，每类带数量）\n    CommandList（listbox）\n      接近度高亮（useProximityHighlight）\n      CommandGroup「最近」（含清除选项）\n      CommandGroup × 类别（行 · 「显示全部 N」）\n    底栏键位提示\n  预览卡\n  role=status（结果个数、作用域变化）',
  keys: [
    ['↑ ↓', '在结果间移动高亮（首尾循环）'],
    ['Enter', '命令与页面：回调 onSelect；对象：变成作用域标签；问句：回调 onAsk'],
    ['⌘/Ctrl + Enter', '对高亮行直接回调 onSelect，info.newTab 为 true（新标签打开由调用方做）'],
    ['Tab / Shift+Tab', '下一个 / 上一个页签（首尾相接）'],
    ['← →', '输入框为空且没有标签时切页签；有字时是移光标'],
    ['Backspace', '输入框为空时删掉作用域标签，回到全局'],
    ['Esc', '关闭对话框，焦点回到打开前的地方；输入法组字中不关'],
  ],
  guidance: {
    aliases: ['Command bar', 'Universal search', 'Spotlight', 'Quick switcher', 'Search and ask', '万能框'],
    use: [
      'IDE 式工作台的主入口：品种、策略、命令、页面、插件在一处，还能直接提问；只要命令用 CommandPalette，只找品种用 SymbolSearch。',
      '类别由调用方给（categories），第一项是「全部」；页签在本地按 item.category 分组、数条数，onQuery 一次返回各类的结果（调用方自己限条数）。「全部」里每类最多 perCategory（4）条，多的是一行「显示全部 N」。受控（category + onCategoryChange）时设上或删掉作用域标签也会回「全部」并通知 onCategoryChange，不会停在原来那类。',
      '行有三种 kind，回车做的事不同：object 变成作用域标签（行尾提示「查看选项」）、command 直接运行（「运行」）、page 直接打开（「打开」）；item.hint 可改字，item.scope=false 让对象行也直接回调。',
      '作用域：选中的对象不打开，变成输入框里的标签（24 高胶囊 + ×），页签收起，onQuery 收到 scope，返回对它的操作（开图、下单草稿、看新闻、跑回测…，按 scope.type 由调用方给）；动作行回调时 info.scope 是那个对象。作用域下的动作不进「最近」。',
      '意图分强弱：强＝问号结尾、英文疑问词开头（后面还有词）、中文疑问词出现在句中任意位置（哪些、什么、怎么、如何、多少、是否、有没有…）、「吗 / 呢 / 么」收尾，一律收起结果区、右侧写「问 ↵」；弱＝只是够长（≥24 个字或 ≥6 个词），长的品种名（Taiwan Semiconductor Manufacturing）也会命中，所以要等搜索回来确实没有结果才当问句。回车调 onAsk(文字, scope)；判定函数用 detectIntent 属性换，返回 true / "weak" / false（createIntentDetector 改阈值）；没传 onAsk 或 labels.ask 就不判定。',
      '问句模式下仍在后台搜：搜出结果时右侧多一个「改为搜索」（labels.searchInstead），点它或按 ↓ 回到结果，文字再变就重新判定；没有任何结果、也不是问句时，回车也把打的字拿去问（空态多一行 labels.askInstead）。',
      '行尾提示：只在高亮行出现，替掉行尾 meta；按住 ⌘/Ctrl 时变「新标签打开」。⌘/Ctrl+Enter 或带修饰键点击：直接回调 onSelect，info.newTab=true，新标签怎么开是调用方的事。',
      '占位轮播：placeholders 给示例查询，每 2800ms 换一条（带 6px 上滑淡入），转 1 轮（placeholderCycles）后停在 labels.placeholder；指针在输入行上时暂停；不跟系统的「减少动态效果」（产品底线，theme/motion.css 头部）。',
      '禁用的行（item.disabled）不亮、不能选，回车跳过它；指针在它上面时底色回到当前行。',
      '预览：对象行的 preview 由调用方渲染（品种的 logo、名称、最新价与涨跌），高亮停 140ms 后浮在面板右侧 12px 外、宽 260；右边放不下换左边，两边都放不下不出。',
      '底栏：导航 ↑↓、选择 ↵、新标签 ⌘↵（Windows / Linux 上是 Ctrl↵）、关闭 Esc，36 高、sunken 底；字由 labels.footer 给，没给就没有底栏。',
      '最近：传 recent + onRecentChange 受控；不传只在内存里（刷新就没，对象行里的节点存不进 localStorage，需要持久化的调用方存 id 再还原）。「清除」是最近组里最后一个真选项（读屏与键盘能到），用样式摆到标题右端。',
      '高亮底色在行间滑动（useProximityHighlight）：滑动 333ms 的 snappy 弹簧，第一次出现不滑；行自己的选中底色是透明的。',
    ],
    avoid: [
      '只需要命令列表（带最近、带多步）用 CommandPalette。',
      '只找品种、要市场分段与按市场过滤的最近用 SymbolSearch。',
      '表单里选一个值用 combobox。',
    ],
    a11y: [
      '输入框是 combobox（cmdk，名字取 labels.title），列表是 listbox，行是 option；aria-selected 说的是当前高亮，不是已选；焦点不离开输入框。',
      'aria-keyshortcuts="Control+Enter Meta+Enter" 写在输入框上，读屏能知道「新标签」那一键。',
      '页签是 role=tablist / tab，aria-selected 标当前；按钮 tabIndex=-1：键盘用 Tab、Shift+Tab 在输入框里轮转，← → 只在输入框为空时切，鼠标点不抢输入框的焦点。作用域下页签收起，Tab 恢复成正常的焦点移动（能到 × 按钮）。',
      '作用域标签的 × 是真按钮，名字取 labels.removeScope(标签文字)，Enter、空格按的是它（不会冒泡去选高亮行）；标签文字用 aria-describedby 挂在输入框上；设上与删掉时在 role=status 里报一次（labels.scopeSet / scopeCleared），换页签报一次（labels.categorySet），结果稳定 400ms 后报一次个数（labels.resultCount，数的是画出来的行，不含「显示全部」）。',
      '问句模式：右侧「问」文字与「改为搜索」用 aria-describedby 挂在输入框上；输入框 aria-expanded=false，没有 aria-activedescendant（结果区不画行）；收起的结果区带 inert，不可聚焦也不被读到。',
      '焦点不被锁住：停在第一个页签再按 Shift+Tab、停在最后一个再按 Tab，焦点走出输入框（摆在页里的面板没有 Esc，WCAG 2.1.2）；作用域下、问句模式下 Tab 也是正常的焦点移动。',
      '回车与结果对得上才动手：结果没回来时按的回车先记着（连同作用域、查询、页签），结果一到、三者没变才对第一行生效；换了作用域、页签、按了方向键、改了字都作废。刚打开时高亮在「最近」上，回车直接选它，不等第一次搜索。',
      '输入法：回车、Esc、退格先判 isComposing 与 keyCode 229；组字中不搜索、不切意图、不删标签、对话框不因 Esc 关；组字结束才取最终的字。',
      '预览卡 aria-hidden、pointer-events: none：读屏不读，别把独有信息放进去。行尾提示、底栏键位也是 aria-hidden 的视觉提示。',
      '高亮底色元素与占位轮播文字都是 aria-hidden 的装饰；读屏读到的占位是输入框自己的静态 placeholder。',
      '占位轮播是自动更新的内容（WCAG 2.2.2 要求超过 5 秒的自动更新可暂停）：用户定了不加暂停钮，靠「转 1 轮就停、悬停暂停、输入后消失」；读屏读到的是输入框静态的 placeholder。',
    ],
  },
} satisfies DocPage
