// SPDX-License-Identifier: MIT
// 照 Salt 文档站补齐的页（2026-11-17，用户：「这些都得补上，而不是那些 MD 文档」）：入门两页、基础七页、Token 与主题两页。
// 写法照 Salt：每页一张表或几条规则，一条一句；数值从 tokens.json / motion.tokens.json 读，不手抄。
// Salt 有、我们原来没定过的（光标、响应式断点、时长档）照搬 Salt 的规则，页上写出处。

import type { ReactNode } from 'react'
import motion from '@katana-ui/tokens/motion.tokens.json'
import tokens from '../src/tokens-json'
import { HEAD_HEIGHTS, HEAD_SUB_EXTRA, ROW_HEIGHTS, type GridDensity } from '../src/blocks/data-grid/data-grid-props'
import { CodeBlock, SymbolMark } from '../src/index'
import { GROUP_ICONS, KatanaMark } from './nav-icons'
import { MotionDriverDemo } from './motion-driver-demo'

type Token = { name: string; value: string | Record<string, string>; usage?: string }
const T = tokens as unknown as {
  color: { themes: { id: string; name: string; note?: string }[]; tokens: Token[] }
  density: { levels: string[]; tokens: Token[] }
  motion: { tokens: Token[] }
}

/** 数据浓度档（tokens.json 的 characteristics k-heat-*），数据可视化页与语义特征页都画这一排。 */
export const HEAT = ['k-heat-0', 'k-heat-1', 'k-heat-2', 'k-heat-3', 'k-heat-4', 'k-heat-5'] as const

export const Lede = ({ children }: { children: ReactNode }) => <p className="gal-lede">{children}</p>
const Src = ({ href, children }: { href: string; children: ReactNode }) => (
  <p className="gal-fd-source">
    出处：
    <a href={href} target="_blank" rel="noreferrer">
      {children}
    </a>
  </p>
)

export function Table({ head, rows }: { head: readonly string[]; rows: readonly (readonly ReactNode[])[] }) {
  return (
    <table className="gal-fd-table">
      <thead>
        <tr>
          {head.map((cell) => (
            <th key={cell}>{cell}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row, i) => (
          <tr key={i}>
            {row.map((cell, j) => (
              <td key={j} className={j === row.length - 1 ? 'gal-fd-usage' : undefined}>
                {cell}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  )
}
const code = (text: string) => <code>{text}</code>

/* ---------- 圆角规则（#251 批 B，kubai Vibe Design Tips 004，2026-11-27） ---------- */

/** 圆角页在 token 表下面接的规则：谁用哪个、嵌套怎么算、哪些并入了、哪些待用户定。数值写 Graphite / Console，值与 tokens.json 一致。 */
export function RadiusRules() {
  return (
    <>
      <h2>谁用哪个</h2>
      <Table
        head={['角色', 'token', 'Graphite / Console', '用在']}
        rows={[
          [
            '面板',
            code('--radius-panel'),
            '0 / 0',
            '面板壳、窗格、标签页条、工具条：方角（精密仪器风，用户 2026-10-17）',
          ],
          [
            '对话框、抽屉',
            code('--radius-dialog'),
            '14 / 14',
            'Dialog、AlertDialog、Sheet、搜索窗；里面的控件仍用 control，不随它变大',
          ],
          [
            '浮层',
            code('--radius-overlay'),
            '8 / 10',
            '菜单、下拉列表、弹出层、悬停卡，以及面板里 8px 的卡与块；分段控件的外壳',
          ],
          [
            '控件',
            code('--radius-control'),
            '6 / 7',
            '按钮（含 sm）、输入框、OTP、下拉触发、分段、工具条上的钮、面板里的小卡与格',
          ],
          [
            '浮层里的行',
            code('--radius-inner'),
            '4 / 5',
            '菜单项、下拉项、命令项、导航菜单链接、分段的选中块、浮层里的筛选行',
          ],
          ['独立的小块', code('--radius-md'), '4 / 4', '键帽、卡的小标、折叠头、芯片：不在浮层里的 4px'],
          ['细条与小徽记', code('--radius-sm'), '2 / 2', '进度条、条形、色块、图例点：原来写 1 到 3px 的'],
          ['胶囊与圆', <>{code('--radius-pill')} / 50%</>, '全圆', '胶囊按钮、LED、滑块槽、头像；不参与嵌套'],
        ]}
      />
      <h2>规则</h2>
      <ul className="gal-list">
        <li>
          内角 = 外角 − 内边距，最低 4（kubai Vibe Design Tips 004）：两个角共用一个圆心。菜单外框 8、内边 6，8 − 6 =
          2，低于 4 取 4，所以行是 {code('--radius-inner')}。同层的框共用一个值。
        </li>
        <li>
          圆角一律从 token 来：CSS 写 {code('border-radius: var(--radius-control)')}，Tailwind 写{' '}
          {code('rounded-[var(--radius-control)]')}，多角写 {code('var(--radius-control) 0 0 var(--radius-control)')}
          。不写像素、不写带像素的兜底；{code('src/radius-tokens.test.ts')} 扫 {code('theme/*.css')} 与所有
          TSX，写一处就红。
        </li>
        <li>切主题时一起变：Console 的输入框、下拉触发、OTP 都是 7，不再有 Input 写死 6 而 Select 取 7 的两套。</li>
        <li>
          零散值就近并入：1、3 → {code('--radius-sm')}；5 → {code('--radius-inner')}；10 → {code('--radius-overlay')}
          ；13 是 26 高的胶囊 → {code('--radius-pill')}；8 的卡 → {code('--radius-overlay')}，8 的输入与按钮 →{' '}
          {code('--radius-control')}。
        </li>
        <li>
          连续曲率：≥ 8px 的面（浮层、悬停卡、对话框、抽屉、搜索窗）在支持 {code('corner-shape')} 的浏览器上取{' '}
          {code('superellipse(1.25)')}（Chrome、Edge 139+），写在 {code('theme/materials.css')} 的 {code('@supports')}{' '}
          里；Safari、Firefox 整块跳过，仍是圆弧。2 到 6px 的控件不加。与 {code('Squircle')} 分工： Squircle 用
          clip-path 生成路径，给要明显超椭圆的地方；这里只是渐进增强。
        </li>
        <li>
          不动：JS 动画里的圆角常量（灵动岛、MorphSurface、GlassCard、BorderBeam 的 {code('borderRadius')}{' '}
          数）是动画起止值，不是主题圆角。
        </li>
      </ul>
      <h2>并入后变了的（&gt; 1px）</h2>
      <ul className="gal-list">
        <li>
          Graphite：侧栏搜索框、流程图加号钮 8 → 6（控件）；导航菜单链接、新闻筛选浮层的行 6 → 4（浮层里的行）；Peer
          卡主块与 FolderReveal 的盒 10 → 8。
        </li>
        <li>Graphite：Select、Combobox、MultiSelect 的下拉面 7 → 8（+1，同浮层）。</li>
        <li>Console：控件 6 → 7、浮层与 8 的卡 8 → 10、行 4 → 5，是「跟主题走」的预期结果。</li>
      </ul>
      <h2>待用户确认</h2>
      <ul className="gal-list">
        <li>
          sm 按钮原来写死 8，比 md（6）还圆，已改成 {code('--radius-control')}（主会话按默认定，不同意就改回）。Graphite
          下 sm 另由 graphite.css 取 {code('--radius-inner')}（4），这次没动。
        </li>
        <li>
          Graphite 下对话框实际是 8，不是 14：graphite.css 的玻璃规则把它盖成了 {code('--radius-overlay')}。
          {code('--radius-dialog')} 现在只在 Console、Sheet、搜索窗生效；要不要让 Graphite 的对话框也取 14，待定。
        </li>
      </ul>
      <Src href="https://vibedesign.tips/004-continuous-corners/">kubai · Vibe Design Tips 004 Continuous corners</Src>
    </>
  )
}

/* ---------- 入门 ---------- */

function DevelopingPage() {
  return (
    <>
      <Lede>在一个 React 项目里用起来：装两个包，引三份 CSS，根节点写主题。没有 Provider。</Lede>
      <h2>1. 装包</h2>
      <CodeBlock
        copyLabel="复制"
        copiedLabel="已复制"
        language="bash"
        code={`pnpm add "git+https://github.com/XartLab/KatanaUI.git#v0.1.0&path:packages/tokens" \\
         "git+https://github.com/XartLab/KatanaUI.git#v0.1.0&path:packages/react"`}
      />
      <p>还没发 npm：按 git 标签装。pnpm 要在 allowBuilds 里放行 @katana-ui/react（装的时候编译到 lib/）。</p>
      <h2>2. 引 CSS（顺序固定）</h2>
      <CodeBlock
        copyLabel="复制"
        copiedLabel="已复制"
        language="tsx"
        code={`import '@katana-ui/tokens/tokens.css' // 令牌：颜色、文字档、间距、密度、动效
import '@katana-ui/react/fonts.css'    // 随包字体（LCD、点阵、窄体）
import '@katana-ui/react/ui.css'       // 组件样式、渲染层，最后引`}
      />
      <h2>3. 根节点</h2>
      <Table
        head={['属性', '值', '作用']}
        rows={[
          [code('data-theme'), '不写 / console', '不写是 Graphite（默认）；console 是暖色旧主题'],
          [
            code('data-updown'),
            '不写 / cn / intl',
            'cn 红涨绿跌；可写在任意容器上往下继承，intl 在 cn 区域里切回绿涨红跌',
          ],
          [code('data-density'), 'high / medium / low', '可写在任意容器上往下继承，默认 medium'],
          [code('data-text-smoothing'), '等', '渲染设置，见「渲染设置」页与 RenderingSettings'],
        ]}
      />
      <h2>4. 用件</h2>
      <CodeBlock
        copyLabel="复制"
        copiedLabel="已复制"
        language="tsx"
        code={`import { Button, DataGrid } from '@katana-ui/react'
import { EquityCurve } from '@katana-ui/react/quant'`}
      />
      <p>也可以用 shadcn 注册表把单个件拷进项目：{code('npx shadcn add <站点>/r/<件名>.json')}。</p>
      <h2>交互行为的底座</h2>
      <p>
        键盘、焦点、选中、读屏这层行为用 UI SDK（vercel-labs/ui，Apache-2.0），写在 dependencies，版本写死{' '}
        {code('0.1.0-beta.17')}
        ，出 1.0 再放开（#263，用户 2026-11-27 定：直接用它当行为层，先做能用，只做 React）。外观、token、对外 props
        与类名都不变；{code('data-slot')}、{code('data-state')}（取值同 Radix 时代）、键盘手感也不变（2026-11-28
        用户定：UI SDK 只换交互行为，外观、data-* 属性名与取值、动画、焦点环、键盘手感以迁移前为准），UI SDK
        自己的状态属性（data-checked 等）仍在旁边，新样式可以读。
      </p>
      <Table
        head={['件', '底座', '状态怎么写在 DOM 上']}
        rows={[
          [
            code('Calendar / DateTimeInput / DateRangePicker / TradingDatePicker'),
            'UI SDK 的 Calendar、DateInput、TimeInput',
            '日格 data-selected、data-today、data-outside-month（另有 data-outside）、data-unavailable、data-disabled，区间 data-selection-start / data-selection-end（另有 data-range-start / data-range-end）、data-preview；分段输入根与各段 data-invalid、data-empty；分段读屏名「年, 起点」（段名加输入名）；Home / End 到当月第一天 / 最后一天，区间用回车定起点后焦点前进一天（UI SDK 默认是周首周尾、焦点不动，这里接管）',
          ],
          [
            code('ListBox'),
            'UI SDK 的 Listbox',
            '项 data-selected、data-disabled；悬停与键盘焦点用 :hover、:focus-visible；方向键到头停住，不绕回另一头（UI SDK 默认绕回，loop=false）',
          ],
          [
            code('TreeView / JsonViewer'),
            'UI SDK 的 Tree',
            '行 data-selected、data-expanded、data-level，层级变量 --tree-level（从 1 起）；不再是 treegrid，是嵌套的 tree / treeitem；禁用的行聚焦不到；回车只走 onAction、不顺带改选中；已展开的分支上按右方向键不动（迁移前的手感；UI SDK 与 APG 是进第一个子项，是仅有的与 APG 不同处，待用户看）',
          ],
          [
            code('Checkbox / Switch / MorphToggle'),
            'UI SDK 的 Checkbox、Switch',
            'data-state：checked / unchecked / indeterminate，开关、圆钮、指示都带（UI SDK 的 data-checked、data-indeterminate 也在）；空格与回车都拨动开关；指示 pointer-events: none',
          ],
          [
            code('RadioGroup'),
            'UI SDK 的 Radio',
            'data-state：checked / unchecked，钮带 value 与 data-orientation，组带 data-orientation 与 aria-required=false；对外仍是 value / onValueChange(string) / orientation；禁用的钮 30% 不透明、方向键跳过',
          ],
          [
            code('Toggle / ChipGroup'),
            'UI SDK 的 Toggle、ToggleGroup',
            'data-state：on / off（UI SDK 的 data-pressed 也在）；ChipGroup 的方向键跳过禁用的芯片（UI SDK 让它们留在路上，这里在 onKeyDown 里接管）；多选的值按芯片的排列顺序给，不按点击先后（有意的改进，待用户看）',
          ],
          [
            code('Progress / Separator / Label / Avatar'),
            'UI SDK 同名件',
            'data-state：loading / complete / indeterminate，root 与填充都带 data-value、data-max；填充整宽、translate 推出去，过渡走 translate（UI SDK 默认写行内百分比宽度，这里写回）',
          ],
          [
            code('Collapsible / Accordion'),
            'UI SDK 的 Collapsible、Accordion',
            'data-state：open / closed（Accordion 各部件另带 data-orientation=vertical）；展开收起是高度过渡（transition，中途反向从当前高度掉头；高度读 --accordion-panel-height，--collapsible-panel-height 同），收起那段读 UI SDK 写在 DOM 上的 data-ending-style，收完才卸载；Accordion 的 ↑↓、Home / End 在标题间走并回绕，禁用的标题是原生 disabled、Tab 与方向键都跳过',
          ],
          [
            code('Tabs'),
            'UI SDK 的 Tabs',
            'data-state：active / inactive（页签与面板）；TabsList 带 aria-orientation；对外仍是 activationMode、forceMount；方向键跳过禁用的页签、两头回绕，禁用的页签 30% 不透明；面板的淡入只在换页签时播，首次渲染不播，放完不留填充（迁移前是 both 填充，会让面板文字变灰度抗锯齿；有意的改进，待用户看）；Tabs / TabsList / TabsTrigger / Label 仍可用 data-slot 改 slot 名',
          ],
          [
            code('ScrollArea'),
            'UI SDK 的 ScrollArea',
            '滚动条 data-state：visible / hidden；UI SDK 不卸载滚动条，用 opacity 过渡（迁移前是指到才挂上，视觉相同）',
          ],
          [
            code('ToggleGroup（分段）'),
            'UI SDK 的 ToggleGroup',
            '选中 data-pressed；方向键走、Tab 只停一个（以前每个按钮都是 Tab 停靠点）',
          ],
          [
            code('Popover / Tooltip / HoverCard / RichPopover / Dialog / AlertDialog / Sheet'),
            'UI SDK 同名件，外面包一层 Radix 写法的兼容层（lib/radix-compat.tsx）',
            '开合读 data-open / data-closed（原来是 data-state），定位变量是 --transform-origin / --available-height（原来是 --radix-*）；浮层在浏览器顶层，不进 Portal，Dialog 与 Sheet 是原生 <dialog>；对外的 asChild、onOpenAutoFocus、onCloseAutoFocus、onEscapeKeyDown、onPointerDownOutside、onFocusOutside 不变；TooltipProvider 的 skipDelayDuration 不再起作用',
          ],
          [
            code('各类菜单 / Select / NavigationMenu / Command / OtpField / Slider / Button 的 asChild'),
            'Radix 或 cmdk，暂留',
            '菜单的级联悬停（#250 的安全三角与延时）是我们接管的 Radix 子菜单，换底座要重做；Select、NavigationMenu、Command、OtpField、Slider 等另批；所以 radix-ui 依赖还在',
          ],
        ]}
      />
      <p>
        用 UI SDK 的 {code('@ui-sdk/core/testing')} 查键盘与 ARIA 模式（{code('checkPattern')}）：测试在
        {code('browser/ui-sdk-behaviors.browser.test.tsx')}，新换的件补一条；primitives 的在{' '}
        {code('browser/ui-sdk-primitives.browser.test.tsx')}。
      </p>
      <h2>文档站版式</h2>
      <Table
        head={['规则', '数值']}
        rows={[
          ['页头：标题 → 导语 → meta 行 → 页签', '间距 8 / 12 / 24px，全走 --space-*'],
          ['标题', 'display 档（28px）、字重 600'],
          ['导语', 'title 档（15px）、行高约 26px，最宽 68ch'],
          ['正文列', '最宽 960px；示例卡片横向滚动，内容不出卡片边'],
          ['页签行', '吸在顶栏下，页面底色，下边一条 --line-100'],
          [
            '右侧「本页」目录',
            '视口 ≥ 1560px 才显示（先保正文 960），200px 宽，列当前页签的 h2 / h3；没有 h2 就不显示',
          ],
          ['目录条目', '13px、次级文字色；当前项主文字色加左侧 2px 线'],
          ['切页与锚点', '切页回到顶；锚点落点让开顶栏与页签'],
          [
            '页末上一页 / 下一页',
            '按左栏次序、跨分组接续；两块并排，小字方向 + 页名，边框 --k-separable-primary-borderColor、圆角 --radius-control；第一页没有上一页、最后一页没有下一页',
          ],
          [
            '左栏换页与记位置',
            '换页后当前项落进渐隐带或看不见时，只滚目录自己的滚动层；滚动位置存 sessionStorage（katanaui-gallery-side-scroll），刷新、收起再展开都回原位；按 / 聚焦搜索',
          ],
          [
            '左栏两端渐隐',
            '上 40px、下 56px，各留 10% 全透明的边；按滚动位置写 data-more-above / data-more-below 驱动，只在那一端还有内容时出现；滚动条仍是 4px 原生条，不隐藏',
          ],
          [
            '窄屏（≤ 760px）目录',
            '左栏不渲染；底部固定 48px 一条栏：左「目录」按钮，右是正在读的节名（省略号截断）；点开是从底边升起的 dialog（showModal），上移 24px 淡入、不压暗背后，Esc、点外面、点条目、点关闭都关，焦点回按钮；条目行高 44px 上下',
          ],
          ['顶栏', '一直吸顶，不做滚出后变毛玻璃浮条（kubai 008 的这一条不取：顶栏有主题切换与面包屑，常驻有用）'],
          ['基础页表格', '三列顶对齐、行高 20px；长字体栈单行截断，全文在悬停提示'],
        ]}
      />
      <h2>本地门禁与快速模式</h2>
      <Table
        head={['规则', '做法']}
        rows={[
          [
            '快速模式查什么',
            <>
              {code('pnpm fast')}（在 packages/react 或仓库根）：只查改动文件的格式与
              lint、类型检查、受影响的单测、受影响页的 e2e（dpr-1）、{code('vr:fast')}；改了共用层（令牌、theme
              样式、lib、primitives、被二十几页引用的件）它只截代表件，跳过 e2e 与整页 {code('vr:fast')}
              （#401），合并前跑全量补上
            </>,
          ],
          [
            '快速模式的预算',
            "60 秒（2026-11-18）：超过一分钟就算 bug，它会以非 0 退出并点名最慢的一步——去修那一步，不要调大预算。现在的做法（#401，从 100 秒以上降到约 46 秒）：类型检查、发包检查、受影响的单测、组件截图四步并行；共用层改动只截 19 个代表件，都在五个截图文件里（每多开一个文件多一次开页，开页占截图那步八成时间）；挑文件只认测试的声明（test('名字' 或件表里的一行），不认别处同名的字符串；单测不隔离（isolate: false）；e2e 只跑改动的件自己那页、最多 15 条",
          ],
          [
            '发包检查（#398）',
            <>
              改到 src、api、type-tests、skills、{code('llms.txt')}、package.json、tsconfig、{code('vite.config.ts')}、
              {code('size-budget.json')} 或这几个脚本时 {code('pnpm fast')} 并行跑四项（约 10 秒）：公开接口快照（
              {code('api/')}，照 lightweight-charts 的 dts-changes）、使用方类型测试（
              {code('type-tests/')}，只引快照、{code('@ts-expect-error')}{' '}
              写错误用法，连随包技能里的示例一起编译）、包体积棘轮（
              {code('size-budget.json')}，按出口量 brotli，预算是量出来的数加 2%，超了红，变小跑{' '}
              {code('pnpm size --lower')}）、随包技能检查（出口、路径、CSS
              变量、主题与密度取值）。接口快照只比类型的形状：注释改了、声明在共用块之间搬家不红
            </>,
          ],
          [
            '内存泄漏（#398）',
            <>
              {code('pnpm memleak')}（约 30 秒，慢档：{code('pnpm full')} 与 CI 跑）：件挂上卸下两段各 120
              次，只看第二段每次平均留下的堆（上限 4096 B）、DOM
              节点（0.1）、监听器（0.05）；三条对照各只漏一种（堆、一个节点、一个监听器），各自必须判成泄漏
            </>,
          ],
          [
            '输入法判断（#213）',
            <>
              键盘事件是不是输入法在组字，只用 {code('lib/ime.ts')} 的 {code('isImeKey(event)')}
              （isComposing 与 keyCode 229 都判，合成事件与原生事件都接）；单测扫 src，手写 {code(
                '.isComposing',
              )} 或{' '}
              {code('keyCode === 229')} 就红，确是别的意思的在那一行写 {code('ime-ok: 原因')}
            </>,
          ],
          ['本地全量', <>{code('pnpm full')}，约 20 分钟，只在必要时跑</>],
          [
            'Vite+ 任务缓存',
            <>
              类型检查、单测、文档自检是 {code('vite.config.ts')} 里 {code('run.tasks')} 的带缓存任务（
              {code('vp run tsc')} / {code('unit')} / {code('docs-check')}），输入没变秒命中
            </>,
          ],
          [
            '提交钩子',
            <>
              {code('.vite-hooks/pre-commit')} 跑 {code('vp staged')}，只对暂存文件 {code('vp check --fix')}
              ；新克隆后跑一次 {code('vp hooks enable')}
            </>,
          ],
        ]}
      />
      <h2>视觉回归</h2>
      <p>
        用自研的 pixelgate（MIT，本地跑，没有云服务）做两层像素比对，都跟提交进仓库的基线逐像素比，有变化就退出码 1：
        组件截图（Vitest
        浏览器模式里直接渲染件，每个件一张，两个主题）管件本身；整页回归管文档站外壳和没有组件截图的页。
      </p>
      <Table
        head={['规则', '做法']}
        rows={[
          [
            '平时改了组件',
            <>
              {code('pnpm fast')}：一分钟内跑完（超过就算 bug）。只截改动的件和引用它的件（Graphite，最多 30
              个，波及更多截代表件）； 改动全有组件截图时不跑整页
            </>,
          ],
          [
            '改了截图测试',
            <>
              {code('pnpm fast')} 只截改动落到的那几个测试（改动在 test 之外就截该文件的全部，最多 30
              个）；改了共用底座（{code('browser/render.tsx')}、{code('browser/open-frame.tsx')}、
              {code('vitest.browser.config.ts')}、{code('vite.config.ts')}、字体与 {code('ui.css')}、{code('shot/')}
              、tokens 包、pixelgate-cli 与 playwright 的版本）才退回代表件，不跑整套（整套约 6 分钟）
            </>,
          ],
          [
            '认不出时',
            <>
              漏截比多截危险：{code('test.each')}、多行声明、模板名这类认不出的写法，diff
              取不到或解析不出行号，都整个文件跑（Graphite）；跳过的测试不算，只改了它们就不截；一张都没跑到算失败
            </>,
          ],
          [
            '组件截图',
            <>
              {code('browser/*.browser.test.tsx')}，测试名等于件的文件名（lcd.tsx → lcd）；基线在
              .pixelgate-unit/baseline/。 新件要配一张，不然快速模式认不出，只能退回整页
            </>,
          ],
          [
            '截图停在哪一帧：能等的等终态',
            <>
              不赌「等 N 毫秒够不够」。截图前统一过 {code('settled()')}（browser/settle.ts）：连着 3
              帧都没有在跑的有限动画或过渡、字体与图片都载完才放行，Radix 浮层要先定好位（定位前外壳是 translate(0,
              -200%)，只看动画会误判已静）。整体 8s 截止，到点抛错并点名没完的动画、「radix popper not
              positioned」或图片，绝不对着半成品截图
            </>,
          ],
          [
            '截图停在哪一帧：计时器长出来的件',
            <>
              {code('waitUntil()')} 等一个看得见的终态再截：打字件等 data-typing 消失，终端回放等可见区（不是
              sr-only）出现最后一行，WordBuild 只放一句、等词数到齐（演示件两句会循环退场，永远没有静止的时刻）
            </>,
          ],
          [
            '截图停在哪一帧：一直在动的件',
            <>
              先看件有没有静态参数：{code('animate={false}')}（DitherChart）、{code('paused')}
              （Orb、InfiniteSlider）。没有就钉时间：画布靠 rAF 与 performance.now 画的，用 {code('withFrameClock()')}
              走固定帧数（MatrixOrb 60 帧；DitherChart 的有限画入走到没有帧为止，所以截的就是演示件本身）；靠
              setInterval 变的（SwitchboardCard，种子固定），用 {code('withFakeIntervals()')} 走固定 8 跳。两个包装都在
              finally 里换回真的，一个测试失败不会拖累同文件后面的。无限循环的 CSS 动画（打字光标）用
              {code('settled({ freezeInfinite: true })')} 停在第 0 刻，它会停住页面里所有无限动画，只给打字光标用
            </>,
          ],
          [
            '截图与演示分开维护的一处',
            'WordBuild：演示件有两句、会循环退场，永远没有静止的时刻，截图只放第一句（单句不退场）；第二句走同一条代码路径，没有单独的截图',
          ],
          [
            '指针位置',
            '鼠标指针会在同一页里跨测试留在原处（限并发后几个文件轮流用同一页），压在按钮上就是悬停态；mount() 每次把指针挪到 body 左上角，截图里的悬停态只能是测试自己做出来的',
          ],
          [
            '截图停在哪一帧：不要靠 prefers-reduced-motion',
            '产品不跟系统的「减少动态效果」（theme/motion.css 头部），组件里没有这条分支；motion 组的 CDP 模拟只对少数件有效，别当稳定手段',
          ],
          [
            '并发与超时',
            <>
              组件截图同时最多 4 页（{code('maxWorkers')}，机器核数更少就取核数），测试 30s、等稳定的截图 10s。13
              个文件一起开页时 WebGL 件的软渲染把 CPU 占满，别的页「等元素稳定」会超时（2026-11-24 main 的 run
              45412157714 有 5 个 15s 超时）；超时是排队，不是件坏了，先看有没有一起开的重件，别先调大超时
            </>,
          ],
          ['怎么验稳定', '同一环境连跑 3 次，截图逐字节一致才算稳；只红一次的像素差先当成不稳定查，不要先收基线'],
          [
            '整页回归（pnpm vr）',
            <>
              有组件截图的页不再截预览区（2026-11-18：423 张降到 30 张，5 分半降到 35
              秒）；留下没有组件截图的页、Paper（浅色）的 11 个浮层页（阴影在浅底上最显眼）、文档站外壳三张与 dpr 2
              的几页关键页
            </>,
          ],
          [
            '全量在哪跑',
            'CI 上并行：单测、组件截图、整页回归、e2e（切 4 片）各一个 job；全部跑在 GitHub 托管的 ubuntu-latest 上，浏览器类 job 在 Playwright 官方镜像里。本地只在必要时跑全量',
          ],
          ['看什么', '只看报告（.pixelgate/report/index.html）里 changed 的图，并排、滑块、红色标出变化的像素'],
          ['确认是预期改动', <>{code('pnpm vr:approve')} 收为新基线，连同代码一起提交；不预期就改代码</>],
          [
            'CI',
            '整页回归只在 PR 上跑 pnpm vr --ci：不写基线，缺基线算失败；失败时 report 作为 artifact 上传，摘要写进 job summary',
          ],
          [
            '本地也不写基线',
            '本地跑 pnpm vr、vr:fast、组件截图与 CI 一样：缺基线、对不上都算失败，不自动写（#345：原来本地缺基线就直接写一张报通过，Windows 上比了 0 张也是 PASS）。新图确认后用 pnpm vr:approve 收，整批覆盖用 pnpm vr:update；本平台还没有基线时会整批红，Windows 的基线见 #339',
          ],
          [
            '基线在哪',
            '.pixelgate/baseline/（Linux 渲染，要提交）；在别的系统上字体光栅不同，要接受 CI 的图时用 pnpm vr:approve --from <下载的 artifact 目录>',
          ],
          [
            '组件截图的基线',
            <>
              .pixelgate-unit/baseline/，只收自建 runner 上渲染的（Playwright 1.56.1 镜像）：沙箱与别的机器的 Chromium
              与字形不同，同样的代码也会红（primitives 七张浮层图在沙箱红、在 runner 过，#218）。CI
              上组件截图红了，artifact pixelgate-unit 里有 runner 的实际截图，核对是预期改动后用{' '}
              {code('pnpm exec pixelgate approve --out-dir .pixelgate-unit --from <下载的目录>')} 收
            </>,
          ],
          [
            '字体固定（#202）',
            <>
              截图里的中文只用仓库自带的 Noto Sans SC（开发依赖 @fontsource-variable/noto-sans-sc，OFL
              1.1）：字体栈里的中文回退名 PingFang SC、Microsoft YaHei UI、Noto Sans SC 都用 @font-face
              指到它，网页字体优先于机器上的同名字体，所以沙箱、自建机、别人的 Linux
              中文字形一样；中文行文常用的西文标点（· — … “ ” § «
              »）也指住，前面的拉丁字体缺它们时才落到这份。组件截图在 {code('browser/render.tsx')} 里引{' '}
              {code('shot/fonts.css')}，整页回归由 {code('pixelgate.vite.config.ts')} 写进
              index.html；线上站点不带。以前没固定时，Chromium 按机器上装的 CJK 字体回退，页面没写 lang
              时还会选日文字形，同一段中文换台机器就变。指向写在 {code('shot/fonts-plugin.ts')}；新增会出中文的字体栈，
              里面至少留这三个名字之一（{code('shot/fonts.test.ts')} 守着）
            </>,
          ],
          [
            '浏览器版本',
            <>
              基线用 runner 镜像里的 Chromium 141（Playwright 1.56.1 的
              chromium-1194）渲染。云会话沙箱默认只有更新的版本，先跑{' '}
              {code('out="$(bash .claude/skills/verify-katanaui/scripts/pw-setup.sh)" && eval "$out"')}
              装上同一版的 headless shell（约 330 MB，export PLAYWRIGHT_BROWSERS_PATH），别再软链凑
            </>,
          ],
          [
            '比较方式',
            'pixelmatch，逐像素色差阈值 0.1，忽略抗锯齿；稳定化：固定时钟、关光标闪烁、动画归零、实时演示保持暂停',
          ],
          [
            '不进视觉回归的页',
            'agent-avatar、arcade-pixel、aurora-curtain、border-beam、grid-loader、matrix-orb、motion-loader、pixel-flow-field、ransom-note、shine-text、wave-text：动画由 JS 逐帧驱动，CSS 关不掉，整页都是这个动画，没有稳定的一块可遮；ai-status：循环动画停的帧不固定，两次运行差几十个像素；market-heatmap：分块布局随量到容器尺寸的时机变，两次运行不一致；它们的行为仍由 e2e 管',
          ],
        ]}
      />
    </>
  )
}

function StylingPage() {
  return (
    <>
      <Lede>样式怎么进页面、怎么跟应用自己的样式共存。</Lede>
      <Table
        head={['规则', '为什么']}
        rows={[
          ['样式是静态 CSS，不在运行时注入', '没有 CSP nonce 的问题；可以缓存、可以按需拆'],
          ['ui.css 最后引', '组件类没有分层，排后面才压得过前面没分层的规则'],
          ['组件只读 --k-* 语义特征与密度变量，不读调色层', '换主题只改调色层；见「三层 token」'],
          ['应用要改样子，覆盖变量，不覆盖类', '类名会随版本变，变量是公开约定'],
          ['类名前缀 k-，data 属性 data-slot', '跟应用的类不撞；测试按 data-slot 找部件'],
          ['Tailwind v4 可以和应用共用', '包里的类按需生成，应用不用额外配置'],
        ]}
      />
    </>
  )
}

/* ---------- 基础 ---------- */

function DurationPage() {
  const springs = Object.entries(motion as Record<string, { stiffness: number; damping: number; mass: number }>)
  const use: Record<string, string> = {
    snappy: '按下、开关、勾选、悬停高亮：跟手，几乎不回弹',
    gentle: '面板最大化 / 还原、侧栏滑出、浮层升起、分割线复位',
    settle: '松手后落位（滑块把手、拖拽卡片）：慢一点、稳',
  }
  return (
    <>
      <Lede>
        两套东西：等待的时长档（照
        Salt），和动效的三条弹簧曲线（我们自己的：弹簧参数解析成按时长走完的曲线，位移与缩放只用它们）。
      </Lede>
      <h2>等待时长</h2>
      <Table
        head={['档', '时长', '什么时候']}
        rows={[
          ['instant', '0 ms', '输入的直接反馈：点、打字、拖、悬停——反馈本身就是确认'],
          ['perceptible', '300 ms', '次要信息延迟出现，如提示'],
          ['notable', '1000 ms', '取数、加载；超过这个就要显示进度（加载件、progress 光标）'],
          ['cutoff', '10000 ms', '系统响应的最晚时间；到了就给状态说明，并让用户能去做别的'],
        ]}
      />
      <Src href="https://www.saltdesignsystem.com/salt/foundations/duration">Salt Design System · Duration</Src>
      <h2>弹簧曲线</h2>
      <Table
        head={['名', '弹簧参数（刚度 / 阻尼 / 质量，只用来解析曲线）', '时长', '用在']}
        rows={springs.map(([name, s]) => [
          code(`--ease-${name}`),
          `${s.stiffness} / ${s.damping} / ${s.mass}`,
          code(`--dur-${name}`),
          use[name] ?? '',
        ])}
      />
      <ul className="gal-list">
        <li>
          CSS 用 {code('transition: transform var(--dur-gentle) var(--ease-gentle)')}；JS 用 lib/motion.ts
          的同名导出，是同一条曲线与时长（{code("{ type: 'tween', duration, ease }")}），不是物理弹簧（#415）。
        </li>
        <li>颜色、透明度的小变化走下面的 {code('--ease-hover')}，不用弹簧，也不再用 linear。</li>
        <li>
          默认不减少动态效果；要跟系统或强制减少，用下面「减少动态效果」一节的开关（用户 2026-12-06
          定，取代以前的「不跟系统」）。
        </li>
      </ul>
      <h2>曲线按角色选</h2>
      <p>
        一个角色一条曲线，不在各件里自己调（kubai Vibe Design Tips 011，2026-11-27，#251）。{code('--ease-exit')} 与{' '}
        {code('--ease-hover')} 是 CSS 关键字 ease-in、ease-out 的同一条曲线，写成 token 是为了全库同一个名字。
      </p>
      <Table
        head={['角色', '曲线与时长', '用在']}
        rows={[
          [
            '入场（位移、缩放）',
            <>
              {code('--ease-snappy')} / {code('--ease-gentle')} 弹簧
            </>,
            '菜单、弹层、提示、对话框、抽屉：用户定的「动效我们自己做」，不换成 cubic-bezier；菜单从触发处长出',
          ],
          [
            '退场',
            <>
              {code('--ease-exit')} {code('cubic-bezier(0.42, 0, 1, 1)')}，{code('--dur-exit')} 120ms
            </>,
            '菜单、弹层、悬停卡、对话框、抽屉、折叠收起、富提示、导航菜单、滚动条消失。慢起、全速离开；只用在退场，用在入场会先慢后顿一下',
          ],
          [
            '悬停、按下、淡入、颜色与不透明度的小变化',
            <>
              {code('--ease-hover')} {code('cubic-bezier(0, 0, 0.58, 1)')}，{code('--dur-hover')} 120ms
            </>,
            '按钮、链接、行、芯片、输入框边框的状态变化，背板与页签内容的淡入。过渡没写时长就取它，不写 CSS 默认的 ease',
          ],
          [
            '一直在屏上、只换位置的',
            <>{code('--ease-snappy')} 弹簧</>,
            '页签与分段的底块、重排位移、条长与标记的滑动（用户定的「弹簧滑移」，不换成 ease-in-out）',
          ],
          [
            '在「跑」的东西',
            <>linear，转一圈 {code('--dur-spin')} 1000ms</>,
            '转圈、不确定进度条、LED 呼吸与闪烁、数据刷新的闪烁淡出（--dur-flash）；位移不用。转圈周期统一取 --dur-spin（#350，以前 1s / 1.2s / 1.6s 混用）；减少动态效果时照转，转圈是信息',
          ],
          [
            '一个接一个进场（列表、标签、头像）',
            <>
              {code('--stagger')} 30ms；JS 用 {code('staggerDelay(i)')}
            </>,
            '第 n 项 delay = n × 30ms，最多错 6 项，之后同时进；减少动态效果时为 0（#350，以前 20 到 60ms 八种写法）',
          ],
          [
            '拒绝、校验失败',
            <>
              {code('kc-shake')}，{code('--dur-shake')} 360ms，{code('--ease-hover')}
            </>,
            '输入非法、口令错、操作被拒：横向小幅抖一下。减少动态效果时为 0，只留颜色（#350，以前三套参数）',
          ],
        ]}
      />
      <ul className="gal-list">
        <li>
          每一段 {code('transition')} 都写曲线，不落到默认的 ease；退场动画（{code('kc-*-out')}、折叠收起）写{' '}
          {code('var(--dur-exit) var(--ease-exit)')}，不写 linear。{code('src/motion-tokens.test.ts')} 扫{' '}
          {code('theme/*.css')}，漏一处就红。
        </li>
        <li>
          不对 width / height / top / left 做过渡：每帧重排。条长写成 {code('--fill')}（0 到 1）用 {code('scale')} 画（
          {code('transform-origin')} 贴着零点），带起点的写 {code('--from')} 加 {code('translate')}，标记的位置用{' '}
          {code('translate')}（轨设 {code('container-type: inline-size')}，位移取 {code('cqw')}
          ）；有点阵纹理的条（Meter、Slider 的填充）scale 会拉伸点，改用 {code('clip-path')}
          裁右边（只重绘、不重排）。写法统一在 {code('src/lib/fill.ts')}。
        </li>
        <li>
          豁免在 {code('motion-tokens.test.ts')} 的 {code('LAYOUT_ALLOW')}
          ，每条写了原因：页签与导航菜单这类宽高跟着文字内容变的、Treemap
          与热力图的格子重排（布局算法给位置、格里有字）、点阵纹理的 AttributionBars 零轴条（待另做）。
        </li>
        <li>
          效果（#251，文档站订单簿页，模拟行情 15 次 / 秒推 5 秒，Chrome DevTools Protocol 的 Performance
          指标，同一台机、同一数据，改前改后交替各 3 次取中位）：布局重排 355 次 → 55 次，布局耗时 130 ms → 32
          ms；样式重算次数没变（约 400 次）。
        </li>
      </ul>
      <h2>没改、待用户确认</h2>
      <ul className="gal-list">
        <li>入场弹簧不动（用户定）；不加回弹（overshoot）：三条弹簧都是近临界阻尼，精密仪器风不要回弹。</li>
        <li>
          prefers-reduced-motion 不直接写在各件里，统一走 {code('data-motion')} 开关（见下一节）；默认
          full，所以不设开关时跟以前一样不减少。
        </li>
        <li>
          LED 的 60ms 状态色过渡（{code('led.css')}）与数据刷新的闪烁保持 linear：它们是状态灯与刷新提示，不是位移。
        </li>
        <li>
          全库只用令牌（用户 2026-12-10 定，#349）：以前「直接写 ease-out 等价于
          token，没逐处换名」的做法作废。写死的时长与曲线、Tailwind 的 duration-* 类、motion/react
          手写参数由棘轮逐文件计数、只许减少（{code('src/motion-ratchet.test.ts')}，规则见「设计决策 ·
          状态切换」）。Tailwind 的默认过渡已指到 {code('--dur-hover')} / {code('--ease-hover')}，ease-in / ease-out
          类指到退场与悬停。
        </li>
        <li>
          Tip 011 的 {code('--ease-in-out')}
          （页签底块、分段底块、侧栏）没有加：这些位置用的是弹簧，用户定过「弹簧滑移」。
        </li>
      </ul>
      <Src href="https://vibedesign.tips/011-easing-curves/">kubai · Vibe Design Tips 011 Easing curves</Src>
      <h2>动效驱动层</h2>
      <p>
        anime.js 5、GSAP、dotLottie、motion 四家引擎由同一个时钟推、读同一套令牌（#409，代码在{' '}
        {code('src/lib/motion-driver/')}）。定格、按帧步进、轨迹测试、减少动态效果一次对所有引擎生效。
      </p>
      <MotionDriverDemo />
      <ul className="gal-list">
        <li>
          全部走令牌曲线（用户 2026-12-12 定，#415）：motion 也不用物理弹簧，snappy / gentle / settle 给 motion 的是与
          anime、GSAP、CSS 同一个缓动函数与时长。原因：四家同轨（演示里三个点逐帧等于模型 ±0.5px，两两相差不超过
          0.5px，以前 motion 途中差约
          0.5px），整套动效可定格、可步进、可审核。手感上的代价：曲线被打断不接速度；跟手、跟滚动与拖拽松手用{' '}
          {code("carry('名')")}（同一条曲线加起点速度项，k 取弹簧阻尼），每帧换目标时整体等于原弹簧的刚度与阻尼。
        </li>
        <li>
          公开出口 {code('@katana-ui/react/motion-driver')}（用户 2026-12-12 定）：只放不绑引擎的部分——
          {code('freezeMotion')} / {code('stepMotion')} / {code('resumeMotion')}
          、时钟、令牌导出、轨迹比对与容差、属性归属、
          {code('reducedAt')}；使用方在自己的测试里定格整个动效系统。各引擎的包装留在库内部（anime / GSAP 的类型文件在
          skipLibCheck: false 下不干净）。
        </li>
        <li>
          时钟：全库一个（{code('motionClock()')}），raf 模式跟 requestAnimationFrame，manual 模式只在{' '}
          {code('step(ms)')} / {code('seek(t)')} 时往前走，一帧按 {code('FRAME_MS')} 16ms；时间只往前，往回 seek
          抛错；测试里用 {code('installClock')} 换掉。
        </li>
        <li>
          anime 的接法：manual 时 {code('engine.pause()')} 冻住所有计时器，经驱动层建的动画每帧{' '}
          {code('seek(时钟时间 − 起点)')}（不经驱动层的 anime 动画只停住、不跟步进）；不用 {code('engine.update(t)')}
          ，它的计时器起点取墙上时间，时钟跑得比墙上快时晚建的动画会跳到中间。
        </li>
        <li>
          GSAP 的接法：manual 时从 ticker 摘掉 {code('gsap.updateRoot')}，由时钟推根时间线；回 raf
          时挪根时间线的起点接上，不跳。滚动驱动的值跟滚动（输入），按时间的补间跟时钟。
        </li>
        <li>
          dotLottie 的接法：播放器从不自己 play()，每帧按素材帧率算出帧号 {code('setFrame')}；帧号钳在 0 到 总帧数−1。
        </li>
        <li>
          motion 的接法：manual 时 {code('MotionGlobalConfig.useManualTiming')} 打开、每帧 {code('processFrame')}
          (时钟时间)；没定格过时照常跑自己的帧循环、WAAPI 加速照旧。定格过一次之后 motion 一直跟时钟走（回 raf
          时由时钟的帧循环推、不再交给 WAAPI），所以继续时从定格处接着走、不跳到墙上时间（#415，以前回 raf
          会一下补上定格的那段时间）；只有审核与测试会定格，应用里不受影响。
        </li>
        <li>
          令牌导出：{code('toAnime(名)')} 给毫秒与缓动函数，{code('toGsap(名)')} 给秒与缓动函数，{code('toCss(名)')} 给{' '}
          {code('var(--dur-*)')} 与缓动；弹簧给的是与 {code('--ease-*')} 的 linear() 同一组积分（时长逐毫秒等于{' '}
          {code('--dur-*')}），补间是同一条 cubic-bezier；不新加曲线。
        </li>
        <li>
          引擎分工：CSS / WAAPI 管简单状态；motion/react 管 React 件的进出场与布局；anime 管 DOM / SVG /
          文字的编排与错峰（样板 RansomNote）；GSAP 管长篇滚动编排（样板 ScrollRevealParagraph）；dotLottie
          管设计师交付的矢量资产（样板 LottieAnimation，实验出口，运行时选型见 #405）。
        </li>
        <li>
          归属规则：同一元素的同一属性同一时间只归一家引擎（transform 的分量都算 transform）；开发构建里第二家来认领抛{' '}
          {code('OwnershipError')}，写明元素、属性与占着的引擎。件里不直接 import 引擎、不碰 motion
          的帧循环、不写引擎自带的缓动名（
          {code("'power2.out'")}、{code("'outQuad'")}），动效棘轮的 engine 一类守着，基线为 0。
        </li>
        <li>
          减少动态效果：驱动层读最近的 {code('data-motion')}（与 MotionPreference 同一套），减少时 anime 与 GSAP
          直接落到终态、无限循环的不建、dotLottie 停在最后一帧、滚动编排不建触发直接全亮。
        </li>
        <li>
          审核时间轴（#413，只在文档站）：页头「审核时间轴」开关或地址加 {code('?devtools=1')}，页底出 GSDevTools
          的时间条，右下是时钟读数与「上一帧 /
          下一帧」（16ms）。拖动条、暂停、选倍率驱动的是统一时钟，四家引擎一起跟；倍率 0.5× 时每真实帧时钟走
          8ms。时间轴长 3 秒，0 是演示区这一次挂上的时刻；打开时整页的时钟都停在 manual，页外的动效也跟它走。
        </li>
        <li>
          回拖：时钟只往前，往回拖时演示区整块重建（换 key），新动画从此刻的时钟起算，等 dotLottie 画出第一帧（最多 2
          秒）后再前进到目标时刻，所以回拖会闪一下；往前拖不重建。时钟的规则没改。
        </li>
        <li>
          哪些能审：「动效驱动层」演示（anime、GSAP、motion 三个点同一令牌同一位移，逐帧重合（±0.5px）；dotLottie
          方块）、RansomNote 页、接了驱动层的拓展 fx 页准（各页面板写明能控到哪）；ScrollRevealParagraph、ScrollCards
          跟滚动走，时间轴不动它；没接驱动层的件面板上写明「控不住」，CSS
          动画不跟。视觉手感用它看，数值验收仍是轨迹测试。
        </li>
        <li>
          动效描述（#417，#405 第 3 类，先不公开，在 {code('src/lib/motion-driver/description.ts')}
          ）：编排类效果写成数据——轨道 = 语义目标（件里的 {code('data-slot')} / {code('data-role')}）× 属性 ×
          关键帧（from → to），曲线只许令牌名（
          {code('instant')} 是硬切），延迟与错峰写成 {code('--stagger')} 的倍数或本轨时长的比例，触发写成 mount / state
          / scroll；{code('playDescription')} 把它解释成 anime 或 GSAP 调用，{code('sampleTrack')}
          按同一份数据算出任一时刻的值，轨迹测试就拿它当模型（别的语言照算即可对账）。样板：PixelGrow、GeometricTitle、MessageBubble（anime），IconMotionCard（GSAP）。
        </li>
        <li>
          拓展 fx
          的接法（#417）：按帧画的（ContourField、ChartGround、FluidGradient、ShockwaveRing、TargetLock、DotReveal、ImageLoading）订时钟的
          tick（{code('subscribeFrames')} / {code('useMotionFrames')}），不再自开 requestAnimationFrame，raf
          模式下一帧最多算 100ms；motion 的（SlashWipe、DepthRing、BookCard）用 {code('lib/motion.ts')}{' '}
          的令牌；编排类用动效描述；其余（SegmentCounter、CardExit、TactilePress、DragRipple 的涟漪让位）留在
          CSS，时长曲线只用令牌，审核面板写明时间轴不跟。
        </li>
        <li>
          容差（轨迹测试 {code('compareTrajectory')}）：位置与宽高 ±0.5px，时间 ±1 帧（16ms），透明度 ±0.01，旋转
          ±0.5°；某帧实测值只要等于模型在前后一帧内某一刻的值就算对上。
        </li>
      </ul>
      <h2>按下</h2>
      <p>
        用户 2026-12-06 定：按下 = 下沉 2px，取代以前各件各自的「缩到 0.96 / 0.97 / 0.99」。依据：设计稿 gamefeel.md
        §2「按钮按下：2px 下沉 + 顶部高光消失；松开 snappy 回弹」。一处实现在 {code('src/theme/press.css')}
        ，所有可按件共用。
      </p>
      <Table
        head={['项', '值', '做法']}
        rows={[
          [code('--press-sink'), '2px', '按住时往下移（translate，不占排版、不挤邻居）'],
          [
            code('--shadow-press-highlight'),
            '同主题 plate 的顶边高光',
            '有底的件静止时顶边 1px 高光，按住时消失（光源左上，gamefeel.md §4）',
          ],
          [
            <>
              {code('--press-dur')} / {code('--press-ease')}
            </>,
            '120ms，--ease-hover',
            '按下那一刻跟手',
          ],
          [
            <>
              {code('--press-release-dur')} / {code('--press-release-ease')}
            </>,
            'snappy 弹簧',
            '松开回弹',
          ],
        ]}
      />
      <Table
        head={['类', '给谁']}
        rows={[
          [code('k-press'), '有底色或描边的：Button 的 default / primary / danger（含 Toggle）、ChipGroup 的芯片'],
          [
            code('k-press-flat'),
            '没有底的：Button 的 ghost、页签、分段项（sm）、工具条按钮、可点的 Card；只沉，不画高光',
          ],
          [
            code('k-press-host'),
            '整块一起沉、按的是里面一部分：Pill（主体带 data-press-trigger）、SplitButton（主动作带，箭头那半不沉）',
          ],
        ]}
      />
      <ul className="gal-list">
        <li>不沉：禁用、进行中（aria-busy）；Button 的 icon 与 link（以前就没有按下态，没改）。</li>
        <li>QuoteCard 与市场热力图的格子有自己的颜色过渡，不套类，直接用同一组 token（下沉也乘 --k-motion）。</li>
        <li>
          不给重量反馈的：盈亏、价格、成交结果（gamefeel.md §2 硬规则），下单确认按钮（gamefeel.md §2
          表最后一行，故意的）。
        </li>
      </ul>
      <h2>减少动态效果</h2>
      <p>
        用户 2026-12-06 定：支持跟随系统，但默认不减少。在任意祖先上写 {code('data-motion')}（或用{' '}
        {code('<MotionPreference value>')}，它同时配好 motion/react 并给 {code('useMotionReduced()')}{' '}
        上下文），往下继承。
      </p>
      <Table
        head={['值', '效果']}
        rows={[
          [code('full'), '默认（不写也是它）：完整动效，不看系统设置'],
          [code('reduce'), '减少'],
          [code('system'), '跟系统的 prefers-reduced-motion：系统要求减少才减少'],
        ]}
      />
      <p>
        减少时怎么退化，照 motion.md §6 与 gamefeel.md §1 的 reduced-motion 条目（ @katana-ui/tokens 的{' '}
        {code('tokens.css')} 里由 sync-tokens 生成的 data-motion 块）：
      </p>
      <ul className="gal-list">
        <li>
          三条弹簧退化为 120ms 线性：开关改写 --dur-snappy / --dur-gentle / --dur-settle
          与对应曲线，用到它们的过渡与动画自动跟着变。
        </li>
        <li>
          位移与缩放乘 {code('--k-motion')}（减少时为
          0）：菜单、弹层、对话框、抽屉只淡入淡出不升起、不滑；按下不沉，只有高光变化；开关钮按住不压扁。
        </li>
        <li>
          数值闪、新条目高亮、重排位移退化为直接赋值（--dur-flash / --dur-enter / --dur-reorder 为 0，dataviz.md
          §5「安静模式」）。
        </li>
        <li>RollingText 不滚、直接换字；跑马灯静止、可横向滚动；实盘点不呼吸；异动流新行只淡入不滑。</li>
        <li>功能不变：每一样在减少时照样能用，只是没有位移。</li>
        <li>
          可以嵌套，最近的一层说了算：每一档都写全整组变量，reduce 里嵌 full、嵌 system（系统没要求减少）都回到完整值。
        </li>
        <li>
          浮层跟着同一档：Popover、Dialog、菜单这些 Portal 到 body 的内容，OverlayPortal 会在 Portal 里再写一层同值的
          data-motion。
        </li>
      </ul>
      <h2>连续性</h2>
      <p>
        状态变了，元素怎么从旧样子走到新样子（用户 2026-12-06
        定）：不是交叉淡化，是让眼睛顺着原来的位置与方向跟过去，一眼就知道东西从哪来、去了哪。 跨件的协同在{' '}
        {code('theme/continuity.css')}，各件自己的进出场在 {code('theme/motion.css')}。
      </p>
      <Table
        head={['规则', '做法']}
        rows={[
          [
            '从哪里来，回哪里去',
            <>
              菜单、弹层、下拉、提示、悬停卡从触发器那一侧长出来：缩放的中心是 Radix 给的 {code('transform-origin')}
              ，4px 位移也朝向触发器（开在下方就从上面落下，开在左边就从右边移过来，按 {code('data-side')} 设{' '}
              {code('--k-pop-x')} / {code('--k-pop-y')}
              ）；退场沿原路收回。以前一律从下方升起，开在下方时缩放往下长、位移往上走，两股方向打架
            </>,
          ],
          [
            '触发器保持按住',
            <>
              弹层开着时，打开它的按钮停在按下那一档的底色上（{code('aria-haspopup')} + {code('aria-expanded=true')}
              ，取各变体自己的 {code(':active')} 色），下拉框的边框提亮一档；弹层收回时有个落脚的地方
            </>,
          ],
          [
            '浮层升起，底层后退',
            <>
              对话框、确认框、抽屉开着时，应用标了 {code('data-overlay-stage')} 的主舞台缩到 0.985（gamefeel.md §1），走
              gentle 弹簧；关上时跟浮层的退场同时用 {code('--dur-exit')} 回到 1。纯 CSS（{code(':has()')}），只认进了
              Portal 的浮层。舞台跟着窗口滚的设 {code('--k-stage-origin')} 指到视口中心
            </>,
          ],
          [
            '兄弟让位，不跳',
            '手风琴与折叠单项的高度在流里过渡，下面的内容跟着被推开、收起时跟着收回；页签的底块与线型底线是同一块（同一条）滑过去，不是旧的淡出新的淡入',
          ],
          [
            '内容晚于容器',
            '折叠展开时高度先长，里面的字晚 40ms 淡入并从上方 4px 落到位；收起时字先走、高度随后收。图标按钮展开成的菜单里，项晚 70ms 淡入，收起时 60ms 先走',
          ],
          [
            '内容带方向',
            <>
              页签往右走，新内容从右边 8px 滑进来，往左反之（读 UI SDK 的 {code('data-activation-direction')}
              ）；只播入场，旧面板当场让出位置
            </>,
          ],
          [
            '形状迁移（morph）',
            <>
              工具条上的单个图标按钮用 {code('<DropdownMenuContent morph>')}
              ：菜单第一帧就是按钮的位置、大小和圆角，长成菜单、盖住按钮，收起时缩回按钮（圆角按两个方向的缩放比补偿；开场那一段菜单不接指针，免得松手误选第一项）
            </>,
          ],
          [
            '可打断',
            '折叠用 transition，展开到一半再点会从当前高度掉头；页签底块、底线、舞台后退也是 transition。弹层与 morph 是 keyframes（Radix 的退场要等 animationend），中途反向从对端重放，时长短到看不出来',
          ],
          [
            '键盘即时',
            <>
              Enter / Space / 方向键触发的折叠展开收起、页签内容切换不播（宿主挂 {code('data-instant')}
              ，指针按下就摘掉；{code('lib/continuity.ts')}）：一天按几百次的操作不等动画。页签底块照滑，它是位置反馈
            </>,
          ],
          [
            '什么时候不动',
            <>
              行情、盘口、表格这类高频刷新的面不加；数据表的分节收起与子行展开、新闻流的分组收起暂时即时（虚拟列表按行定位，要过渡得经虚拟化器重排，另开票）。位移与缩放都乘{' '}
              {code('--k-motion')}：减少动态效果时归零，只剩淡入淡出
            </>,
          ],
        ]}
      />
      <h2>数据刷新</h2>
      <p>
        数据会自己更新的地方（行情、新闻流、连板天梯、自选），变了的地方要让人看得出，但不能晃眼。五条规则，共用层在{' '}
        {code('src/lib/live.ts')}，皮肤在 {code('src/theme/live.css')}，各件不再自己写闪烁。
      </p>
      <Table
        head={['规则', '做法']}
        rows={[
          [
            '数值变了，闪 600ms',
            '涨 / 跌色的弱化档铺在背景上，线性淡到透明；字色不动，对比度不降。用 useValueFlash + .k-live-flash。',
          ],
          [
            '新条目高亮 1200ms',
            '左侧 2px 蓝线（--signal-blue，与选中的橙、涨跌色、炸板的琥珀都分开）加底色，前一半保持、后一半淡出。用户已经滚离顶部时，新条目只计数、不插入，点「新增 n 条」再合入。用 useEnterMarks + .k-live-enter。',
          ],
          [
            '重排位移 240ms',
            '行从旧位置平滑移到新位置（FLIP，只动 transform），缓动用 --ease-snappy。用 useFlipList。',
          ],
          [
            '状态变化闪一次',
            '状态字符串变了闪一次；炸板这类坏消息用警示色（琥珀，更糟用跌红）闪两下。用 useStatusFlash + .k-live-alert。',
          ],
          [
            '同一格 1 秒最多闪一次',
            '窗口里的变化直接换值、不补闪，行情密的时候不晃眼。常量 LIVE_FLASH_GAP_MS，只在 JS 里。',
          ],
        ]}
      />
      <Table
        head={['名', '值', '什么时候']}
        rows={[
          ...T.motion.tokens.map((token) => [code(`--${token.name}`), token.value as string, token.usage ?? '']),
          [code('LIVE_FLASH_GAP_MS'), '1000 ms', '同一格两次闪烁之间至少隔多久（节流，TS 常量，不是 CSS 变量）。'],
          [code('--ease-snappy'), '弹簧', '重排位移的缓动；颜色与透明度的淡出用线性，不用弹簧。'],
        ]}
      />
      <ul className="gal-list">
        <li>涨跌色读 --pnl-up / --pnl-down，「涨跌颜色」设成红涨绿跌时跟着互换，闪烁不用再写一遍。</li>
        <li>
          tokens 里没有涨跌色的弱化档，所以用 color-mix 把涨跌色按 24% 混进底色；底下本来有色的件（热力图格子）用
          --k-live-base 交出自己的底色。
        </li>
        <li>动效只是辅助：变化本身要写在文字里，不靠闪色一个通道。</li>
        <li>
          价格与盈亏的跳动（2026-12-06 照规格核对）：只闪色、不给任何重量反馈（不下沉、不弹、不放声，gamefeel.md §2
          硬规则）；闪烁 ≤ 1 次 / 秒，在 readability.md §23「≤ 2Hz」以内；减少动态效果时不闪、直接换值（dataviz.md
          §5）。
        </li>
        <li>用法与演示见「布局与导航」里的 live 页。</li>
      </ul>
    </>
  )
}

function ModesPage() {
  return (
    <>
      <Lede>一套 token 名，多套值。组件不知道当前是哪套主题。</Lede>
      <Table
        head={['主题', '怎么开', '说明']}
        rows={T.color.themes.map((theme) => [
          theme.name,
          theme.id === 'graphite' ? '根节点不写 data-theme（默认）' : code(`data-theme="${theme.id}"`),
          theme.note ?? '',
        ])}
      />
      <ul className="gal-list">
        <li>新主题 = 以 Graphite 为底、只改底色、灰阶、线与信号色；阴影、圆角、材质跟底主题走。</li>
        <li>
          Graphite 与 Paper 照 TradingView 网页版图表页的配色（2026-12-29 用户定，细则见「颜色」页）；Console
          保留品牌橙。
        </li>
        <li>每套主题都过对比度：正文灰（ink-300）与涨跌色在面板底（bg-300）上 ≥ 4.5:1。</li>
        <li>加主题只改 tokens.json 的 color.themes 与各 token 的值，生成脚本与文档站自动跟上。</li>
        <li>
          换主题不闪：应用启动时调一次 {code('installThemeRestyle()')}。根节点或任意子树的
          data-theme、data-updown、data-density 一变，这一帧里所有过渡时长为
          0、已经起了的过渡跳到终点，颜色直接落到新主题，两帧后恢复；关键帧动画照常（取法 ELY NSH UI）。
        </li>
      </ul>
      <h2>叠加在主题上的开关</h2>
      <Table
        head={['开关', '值', '作用']}
        rows={[
          [
            code('data-updown'),
            'cn / intl',
            '涨跌色对调（cn 红涨绿跌，intl 绿涨红跌）；组件只写 pnl-up / pnl-down。可写在任意容器上，往下继承：A 股区域用 cn，同屏的加密货币面板不写（或写 intl）',
          ],
          [code('data-transparency'), 'reduced', '去掉毛玻璃与半透明'],
          [code('data-density'), 'high / medium / low', '高度与内距，见「密度」'],
        ]}
      />
      <ul className="gal-list">
        <li>LCD 窗在任何主题下都是深色岛（lcd-bg）。</li>
        <li>主题切换只改根节点属性，不重渲染组件。</li>
        <li>
          涨跌色可在任意子树用 data-updown 切，A 股区域用 cn；只换 pnl-up / pnl-down 不够，引用它们的语义
          token（k-tone-*、div-pos 等） 在同一个选择器里重声明，子树里才会跟着换。
        </li>
      </ul>
    </>
  )
}

/** DataGrid 各档的格内边距、正文与用处（行高与表头高读组件里的常量，不手抄）。 */
const GRID_DENSITY: readonly [GridDensity, string, string, string][] = [
  ['compact', '8px', '12px w500（数据字）', '面板密表：自选栏、盘口'],
  ['default', '8px', '12px w500（数据字）', '面板里的一般表'],
  ['relaxed', '8px', '12px w500（数据字）', '带子行、按钮的表'],
  ['comfortable', '12px，首列左 20px', '14px w400；表头 13px 次要色', '整页的表：选股器、持仓、报告'],
]

function SizePage() {
  const value = (name: string, level: string) => {
    const token = T.density.tokens.find((t) => t.name === name)
    return token && typeof token.value === 'object' ? token.value[level] : '—'
  }
  const rows: [string, string, (level: string) => string][] = [
    ['控件高', 'k-size-base', (l) => value('k-size-base', l) ?? '—'],
    ['行高（表格行、菜单项、图标按钮）', 'k-size-row', (l) => value('k-size-row', l) ?? '—'],
    ['勾选框、开关', '—', (l) => ({ high: '12px', medium: '14px', low: '16px' })[l] ?? '—'],
    ['图标', '—', (l) => ({ high: '12px', medium: '14px', low: '16px' })[l] ?? '—'],
    ['指示条（标签页下划线、导航轨迹）', '—', (l) => ({ high: '1px', medium: '2px', low: '2px' })[l] ?? '—'],
  ]
  return (
    <>
      <Lede>尺寸跟密度走，同一行里的件等高、文字落在同一条基线上。</Lede>
      <Table
        head={['用途', 'token', ...T.density.levels]}
        rows={rows.map(([what, token, at]) => [
          what,
          token === '—' ? '—' : code(`--${token}`),
          ...T.density.levels.map(at),
        ])}
      />
      <ul className="gal-list">
        <li>图标不小于 12×12。</li>
        <li>边框与分隔线固定 1px，不随密度变。</li>
        <li>容器（表格行）= 控件高 + 上下各一档小间距。</li>
        <li>字号不随密度变（数据字固定）。</li>
      </ul>
      <h2>数据表的行高档（DataGrid density）</h2>
      <Table
        head={['档', '行高', '表头（有 sub 时）', '格内左右', '正文', '用在']}
        rows={GRID_DENSITY.map(([level, pad, text, use]) => [
          code(level),
          `${ROW_HEIGHTS[level]}px`,
          `${HEAD_HEIGHTS[level]}px（${HEAD_HEIGHTS[level] + HEAD_SUB_EXTRA[level]}px）`,
          pad,
          text,
          use,
        ])}
      />
      <ul className="gal-list">
        <li>整页的表（选股器、持仓、报告）用 comfortable，面板里的密表用 compact / default；三档旧值不改（#90）。</li>
        <li>comfortable 默认画行间 1px 横线（--k-separable-tertiary-borderColor），不画竖线；悬停整行提亮一档。</li>
        <li>单位 10px w500 次要色、跟在数后空一格；代码芯片 12px w600、高 24、圆角 radius-control。</li>
        <li>
          这两样是共用的 .k-code-chip /
          .k-num-unit（theme/cell-type.css，#92）：QuoteTable、Watchlist、LimitLadder、EventCalendar 与 DataGrid
          同一份；面板密表只换格内排版，行高不变。
        </li>
        <li>
          报告类的原生表（SeriesExplorer、HypothesisLedger、StrategyReport、图的表格视图）给 table 加
          .k-table-comfortable，读同一组 --k-table-* 变量，数值与 comfortable 一致（#92）。
        </li>
        <li>两行表头：有一列带 sub 时所有列头名字顶到同一条线，单行列头与两行的第一行同一基线（#92）。</li>
      </ul>
      <Src href="https://www.saltdesignsystem.com/salt/foundations/size">Salt Design System · Size</Src>
      <Src href="https://www.tradingview.com/screener/">
        TradingView 选股器（comfortable 的数值，#90 记录的 2026-11-18 实测）
      </Src>
    </>
  )
}

function ResponsivenessPage() {
  return (
    <>
      <Lede>工作台是桌面应用：主要在 M 以上。窄屏只保证能看、能退出，不保证能交易。</Lede>
      <Table
        head={['档', '宽度', '栅格列', '版面']}
        rows={[
          ['XS', '0–599', '2', '单列；侧栏收起成抽屉'],
          ['S', '600–959', '4', '单列为主；面板上下叠'],
          ['M', '960–1279', '6', '侧栏 + 内容；面板两列'],
          ['L', '1280–1919', '8', '工作区默认；文字为主的页最宽 1280 居中'],
          ['XL', '≥1920', '12', '大屏模式：面板缝加宽，读数放大'],
        ]}
      />
      <ul className="gal-list">
        <li>看板、工作区用流式栅格（跟着窗口变）；文档、设置这类文字页用固定栅格，最宽 1280 居中。</li>
        <li>页边距与栅格间距跟密度走：高 12、中 24、低 36。</li>
        <li>面板最小 240 × 160；小于它显示「太小」占位，不硬挤。</li>
      </ul>
      <Src href="https://main.saltdesignsystem.com/salt/foundations/responsiveness/breakpoints">
        Salt Design System · Breakpoints
      </Src>
    </>
  )
}

function CursorPage() {
  return (
    <>
      <Lede>光标说明「这里能做什么」。只有能点的地方是手形。</Lede>
      <Table
        head={['光标', '用在']}
        rows={[
          [code('pointer'), '能点的件：悬停、按下、已选中'],
          [code('default'), '不能点的文字、面板底、标签'],
          [code('text'), '能输入、能选中的文字；只读的输入框也是 text'],
          [code('not-allowed'), '禁用的件（同时降透明度，不只靠光标）'],
          [code('grab / grabbing'), '能拖的东西：悬停 grab，拖动中 grabbing'],
          [code('ew-resize / ns-resize'), '只能横向 / 纵向拖的：分割线、列宽'],
          [code('crosshair'), '图表绘图区（十字光标模式）'],
          [code('progress'), '系统忙、用户要等（超过 1 秒时）'],
        ]}
      />
      <Src href="https://www.saltdesignsystem.com/salt/foundations/cursor">Salt Design System · Cursor</Src>
    </>
  )
}

function AssetsPage() {
  return (
    <>
      <Lede>图标、品牌标、品种徽标与徽标来源。</Lede>
      <h2>图标</h2>
      <ul className="gal-list">
        <li>只用 lucide-react（ISC）；控制台专用的少数图标自己画，同样 24 栅格、1.75 线宽。</li>
        <li>尺寸跟密度：12 / 14 / 16；颜色跟文字（currentColor），不单独上色。</li>
        <li>图标按钮必须有读屏名（aria-label）；纯装饰的图标写 aria-hidden。</li>
        <li>导航只给大分组配图标，条目不带。</li>
      </ul>
      <div className="gal-fd-icons">
        {Object.entries(GROUP_ICONS).map(([name, Icon]) => (
          <span key={name}>
            <Icon aria-hidden />
            <small>{name}</small>
          </span>
        ))}
      </div>
      <h2>品牌标</h2>
      <div className="gal-fd-icons">
        <span>
          <KatanaMark size={32} />
          <small>32</small>
        </span>
        <span>
          <KatanaMark size={20} />
          <small>20</small>
        </span>
      </div>
      <p>圆角方框里一道斜刃，刃尖用 --accent。正式标定下来以后替换。</p>
      <h2>品种徽标</h2>
      <div className="gal-fd-icons">
        <span>
          <SymbolMark symbol="AAPL" name="Apple" size="md" />
          <small>字母圆标</small>
        </span>
      </div>
      <p>没有授权的公司标一律用字母圆标（SymbolMark），不抓别人的 logo。</p>
      <h2>徽标</h2>
      <p>
        品种、公司、币种、交易所的图由 <code>@katana-ui/logos</code> 解析（#94，2026-11-19）：应用根上包一次
        LogoProvider，SymbolMark 没给 src 时按来源顺序逐个试，都失败退回字母。
      </p>
      <ul className="gal-list">
        <li>
          加密币用许可清楚的开源包：内置 <code>web3icons()</code> 取 @web3icons/core（MIT，1790 个币、30
          个交易所），每个 SVG 按需载入（1–3 KB 一个）；cryptocurrency-icons（CC0）用命令行下载补缺。
        </li>
        <li>
          币标只配 assetClass crypto：BTCUSDT、BTC-PERP、BINANCE:BTC 这类写法自动认出，裸代码 META
          不配币标（可能是股票）。
        </li>
        <li>
          企业徽标是商标，不进本仓库也不进包：应用自托管（selfHosted），或用徽标服务（urlTemplate，如 Logo.dev），key
          由应用给。
        </li>
        <li>
          自托管按「代码.场所」命名，场所用 ISO MIC：<code>600519.XSHG.svg</code>、<code>00700.XHKG.svg</code>、
          <code>AAPL.XNAS.svg</code>，再退到 <code>AAPL.svg</code>；币在 <code>crypto/BTC.svg</code>，交易所在{' '}
          <code>venues/binance.svg</code>。
        </li>
        <li>
          A 股、港股没有开源合集，三条路，都按「代码.场所」存进应用自己的目录，失败的不中断、写 manifest.json：
          <ul>
            <li>
              付费包下载后自托管：<code>companiesLogo({'{ token }'})</code>（companieslogo.com，沪{' '}
              <code>600519.SS</code>、深 <code>000001.SZ</code>、港股 <code>0700.HK</code>
              ，条款允许下载后自托管；北交所暂不支持），
              <code>katana-logos fetch --provider companieslogo --token …</code>；EODHD 也有 60 多个交易所的徽标包。
            </li>
            <li>
              按官网域名取：<code>logoDev({'{ token }'})</code>（Logo.dev 按代码的接口只收 NYSE /
              NASDAQ，按域名的接口全球通用）或 <code>byDomain(模板)</code>；域名由应用的 <code>domainMap</code>
              （「代码.场所」→ 官网域名，如数据层从公司资料里拿）给， 命令行用 <code>--domains map.json</code>。
            </li>
            <li>
              只能热链：<code>logoKit({'{ token }'})</code>（LogoKit，
              <code>img.logokit.com/ticker/…&amp;fallback=404</code>，没标回 404 由我们退回字母）；免费档
              64px、要放署名链接、条款不许下载自托管（命令行拒绝它），每个应用 / 用户用自己的 publishable key。A
              股后缀默认 <code>.SZ</code> / <code>.SS</code>（它的文档没写，待拿 key 实测后再定，可用{' '}
              <code>suffix</code> 改），北交所不映射。
            </li>
            <li>
              自己整理：按 <code>600519.XSHG.svg</code> 命名放进自托管目录，用 <code>selfHosted</code> 读。
            </li>
          </ul>
        </li>
        <li>
          全市场一次铺满用 <code>katana-logos sync --list market.csv --out public/logos</code>（清单列
          symbol、venue（ISO MIC）、name、domain，A 股、美股、港股、加密币放一份）。推荐：免费源为主（2026-11-19
          定，不付费）——官网图标（清单的 domain，其次 Wikidata 的官网；SVG → apple-touch-icon → 最大的 icon →
          /apple-touch-icon.png → /favicon.ico → Google） → Wikidata 徽标（P154，按交易所 + 代码批量查，每批 200）→
          web3icons → 都没有画字母；companieslogo（沪深 .SS / .SZ，许下载自托管）、
          付费包、LogoKit（只登记热链）写进配置才用。
        </li>
        <li>
          质量过滤：小于 32px、Google 的 16px 地球占位、宽高比大于 2.2
          的横向字标、全透明或一整块单色都丢，记原因，接着试下一个来源； coverage.md
          按市场列命中率、来源占比、被丢原因与缺失清单。
        </li>
        <li>增量：来源没变、没过 --refresh 天的跳过；并发默认 6，失败重试 2 次，一个品种出错不影响别的。</li>
        <li>不抓任何平台（TradingView、东方财富、雪球、富途等）的徽标 CDN：那是平台自有资产，条款不允许转用。</li>
        <li>
          不用 TradingView 等平台自己的 CDN 上的图（如它的 moutai.svg）：那是它的私有资源，没有授权；key
          一律由应用给，包里不写死。
        </li>
        <li>
          代码规范化：BTCUSDT / BTC-USDT / BTC/USDT / BTCUSDT.P → BTC；600519.SH、sh600519 → 600519.XSHG；0700.HK →
          00700.XHKG。
        </li>
        <li>没有图就画字母圆标；同一个地址失败一次就不再请求（失败缓存），成功的下次先用。</li>
        <li>文档站的股票图是自绘示意图（public/logos-demo/），不是这些公司的标志。</li>
      </ul>
      <p className="gal-note">
        与上面「不抓别人的
        logo」的关系：仍不抓、不收进仓库；应用自己有授权（自托管或徽标服务的条款）时由它配来源。Logo.dev
        不默认接（2026-11-19 定），要用时应用自己给 key。
      </p>
    </>
  )
}

function DataVizPage() {
  const pick = (prefix: string) => T.color.tokens.filter((t) => t.name.startsWith(prefix))
  const swatches = (list: Token[]) => (
    <div className="gal-fd-ramp">
      {list.map((t) => (
        <span key={t.name} title={t.usage}>
          <i style={{ background: `var(--${t.name})` }} />
          <small>{t.name}</small>
        </span>
      ))}
    </div>
  )
  return (
    <>
      <Lede>图表的颜色、线与读数。颜色按「数据是什么」选色板，不按好看。</Lede>
      <h2>分类色（series）</h2>
      {swatches(pick('series-'))}
      <p>不同的东西（策略、品种）。最多 7 个，再多合进「其他」。</p>
      <h2>数据浓度（heat）</h2>
      <div className="gal-fd-ramp">
        {HEAT.map((name) => (
          <span key={name}>
            <i style={{ background: `var(--${name})` }} />
            <small>{name}</small>
          </span>
        ))}
      </div>
      <ul className="gal-list">
        <li>
          有大小、没有正负的数据（热力格、直方柱、分层次序、成交量、密度、点阵面）一律用
          --k-heat-1…5，越大越亮；--k-heat-0 是空档（没数据或零值的格）。
        </li>
        <li>数值：主文字色混透明 6 / 16 / 30 / 50 / 64 / 84%（heat-0…5），换主题跟着主文字色走，不另写色值。</li>
        <li>
          Graphite 压在 bg-100 上约 #161616 / #2f2f2f / #515151 / #838383 / #a6a6a6 / #d7d7d7；Console 约 #21201d /
          #373531 / #55524c / #807c74 / #9f9a8f / #cac4b6。
        </li>
        <li>
          格上的字：heat-0…2 用 --k-heat-fg-low（主文字色，Graphite 在 heat-2 上 7.9:1），heat-3…5 用
          --k-heat-fg-high（最底层底色，Graphite 在 heat-3 上 5.5:1、Console 4.8:1；heat-3 原为 46%，Console 上只有
          4.2:1 过不了 AA，提到 50%）。
        </li>
        <li>
          品牌橙只给焦点角括号（#50）：顺序色阶 seq-100…600 是橙系，不再给数据用，token
          留着只为别的项目兼容（2026-11-18，评审 #78 定）。
        </li>
      </ul>
      <h2>顺序色阶（seq，不用于数据）</h2>
      {swatches(pick('seq-'))}
      <p>旧的橙系顺序色阶，数据浓度改用上面的 heat；新代码不读。</p>
      <h2>发散色阶（div）</h2>
      {swatches(pick('div-'))}
      <p>有正负、有中点（涨跌幅、偏离）；跟 data-updown 走。</p>
      <h2>规则</h2>
      <ul className="gal-list">
        <li>网格 chart-grid、轴 chart-axis、十字线 chart-crosshair；网格与零线吸到像素（渲染设置）。</li>
        <li>数值用数据字（--font-num，等宽数字）；单位与币种小一号、淡一档。</li>
        <li>每个图都能切成表格看（图下的表格按钮）。</li>
        <li>颜色不是唯一信号：涨跌同时有正负号，系列同时有图例或末端标签。</li>
      </ul>
      <h2>三种画风</h2>
      <p>同一张迷你图（Sparkline 与 MiniChart 的 look）有三种画风，一屏里只用一种。</p>
      <ul className="gal-list">
        <li>default：行情面板的画风，涨跌色的线加线下渐变，默认外观，不变。</li>
        <li>
          instrument：把数据当成科学档案来排版，1px
          中性墨色细线，全图只有一个信号色（只标「此刻要看的地方」：末端点与批注）， 配 +
          点阵、对位角标、投影谱、极值小十字与研究员批注；用在研究与复盘这种要看清分布的场合。
        </li>
        <li>
          ascii：终端字形，块字符或盲文点阵、等宽字或点阵字体，最新一列用信号色；用在状态栏、日志旁、加载这类终端感的地方。
        </li>
        <li>instrument 不用涨跌色，ascii 默认也不用（要着色传 tone）；涨跌靠旁边的数字与正负号表达。</li>
      </ul>
    </>
  )
}

/* ---------- Token 与主题 ---------- */

function NamingPage() {
  return (
    <>
      <Lede>看名字就知道它属于哪一层、能不能在组件里用。</Lede>
      <Table
        head={['层', '形式', '例子', '组件里能用吗']}
        rows={[
          ['原值（foundation）', '--k-<类>-<名>', code('--k-color-white'), '不能，只给语义特征引用'],
          ['调色（palette）', '--<族>-<档>', code('--ink-200  --bg-300  --signal-green'), '不能（老件在逐步迁走）'],
          [
            '语义特征（characteristics）',
            '--k-<特征>[-<强调>]-<属性>[-<状态>]',
            code('--k-actionable-bold-background-hover'),
            '能，组件只读这一层',
          ],
          ['密度', '--k-size-* / --k-spacing-*', code('--k-size-base  --k-spacing-200'), '能'],
          ['文字档', '--text-<档>（font 简写前三项）', code('font: var(--text-data) var(--font-num)'), '能'],
          ['字族', '--font-<角色>', code('--font-sans  --font-num  --font-mono'), '能'],
          ['动效', '--ease-<名> / --dur-<名>', code('--ease-gentle'), '能'],
        ]}
      />
      <h2>读哪一层（G0，2026-11-18 定）</h2>
      <ul>
        <li>
          次序：原始色阶（{code('--bg-000…400')} {code('--ink-100…400')} {code('--signal-*')}）→ 语义 token（
          {code('--pnl-up')} {code('--chart-grid')} {code('--shadow-overlay')} 这类按用途命名、分主题取值的）→
          characteristics（
          {code('--k-*')}，只引用前两层，不写字面值）。
        </li>
        <li>
          新代码只读 {code('--k-*')} 与语义 token，不直接读色阶：底用 {code('--k-surface-*')}，字用{' '}
          {code('--k-content-*')}
          ，状态色用 {code('--k-status-<ok|warn|danger|info|neutral>-<foreground|background|borderColor>')}，涨跌用{' '}
          {code('--k-tone-<up|down|flat>-foreground')}，图用 {code('--k-chart-*')}。迁移模板是
          Button（primitives/button.tsx）。
        </li>
        <li>
          「进行中」（Agent 在跑、步骤在跑、工作中）用 {code('--k-status-progress-foreground')}：中性亮色（Graphite 是
          ink-100），不用强调橙、不用蓝；「在动」靠转圈图标、当前刻度与状态词。强调橙跟失败红在绿色弱下 OKLab 色差只有
          0.041，换成中性亮色后跟失败、阻塞、完成三色在正常、绿色弱、红色弱下都不低于
          0.23（#211，src/lib/progress-tone.test.ts 守着 ≥ 0.15）。
        </li>
        <li>
          Tailwind 的颜色类（{code('bg-surface-3')} {code('text-ink-2')} {code('text-danger')}）在 theme.css 里已改指
          characteristics，值与改前逐个相等；{code('bg-alpha-white-N')} 那一列是调色刻度，迁移时换成按用途的{' '}
          {code('--k-*')}。
        </li>
        <li>
          阴影：浮层（popover、hover-card、菜单、toast）读 {code('--shadow-overlay')}
          ，贴着触发器的列表（select、combobox、multi-select）读 {code('--shadow-overlay-sm')}，tooltip 读{' '}
          {code('--shadow-tooltip')}，dialog 与 sheet 读 {code('--shadow-dialog')}，开关滑块读 {code('--shadow-thumb')}
          ；件里不写 rgba。除 Paper 外各主题同值（就是改前写死的值），Paper 轻一档。
        </li>
        <li>
          输入件（G2，2026-11-18）：文本框、日期框、日期区间框读 {code('--k-editable-background')}（alpha-white-3 档）、
          {code('--k-editable-borderColor')}（alpha-white-7 档），聚焦边 {code('--k-editable-borderColor-active')}
          （alpha-white-12 档）； 以拖与按键为主的带框数值件（NumberInput、ShortcutRecorder）读{' '}
          {code('--k-editable-bold-*')}：底更淡（alpha-white-2 档）边更重（alpha-white-10 档），悬停底 4 档、拖动中底 6
          档边 14 档。不合法一律是 {code('--k-status-danger-foreground')} 的实色边（同 Input 的 aria-invalid）；原来
          NumberInput 与 DateTimeInput 写死的 55% 浅红不跟主题，去掉了。
        </li>
        <li>
          选中与键盘位置：日历选中的日子、区间两端是 {code('--k-selectable-bold-background-selected')} 实心底配{' '}
          {code('--k-selectable-bold-foreground-selected')} 字，区间中段 {code('--k-selectable-bold-background')}
          （alpha-white-10 档）；日期框里正在打的那一段是 {code('--k-focused-background')}
          。无框小按钮（日历翻月、清除钮、预设项）的悬停底统一 {code('--k-actionable-subtle-background-hover')}
          （alpha-white-4 档，原来各写 5 档）；胶囊（ChipGroup、FilterBar）的边统一按钮的{' '}
          {code('--k-actionable-borderColor')}（alpha-white-7 档 ，原来 8 档）。
        </li>
        <li>
          状态语气在代码里是 {code("Severity = 'neutral' | 'ok' | 'warn' | 'danger'")}（状态灯与仪表多
          off、accent），涨跌是 {code("Tone = 'up' | 'down' | 'flat'")}，都在 src/lib；状态灯用{' '}
          {code('ledOf(severity)')}，不再各写映射表。
        </li>
        <li>
          基础件（G1，2026-11-18）：原来写 {code('bg-alpha-white-N')} 的地方按用途换成新的
          characteristics，值逐个相等——浮层边 {code('--k-overlay-borderColor')}（7%）/ {code('-compact-')}
          （9%，贴触发器的列表）/ {code('-dialog-')}（9%）；输入框 {code('--k-editable-*')}（4% 底、8% 边、聚焦
          22%）；菜单与列表行 {code('--k-selectable-*')}（密排高亮 4%、悬停 5%、展开 7%、选中 9%）；
          勾选、单选、开关选中是 {code('--k-selectable-bold-*')}（实心 ink-100 + 最深底色的勾）；开关轨道{' '}
          {code('--k-selectable-track-*')}。浮层影子读 {code('--k-overlay-*-shadow')}。
        </li>
        <li>
          尺寸统一 {code("size: 'sm' | 'md'")}（Button、Input、Textarea、Toggle、ToggleGroup、MorphToggle），md
          是默认；旧名 {code("'default'")} 等于 md，ToggleGroup 的 {code('variant')} 改叫 {code('size')}
          ，都留一个版本。Button / Toggle 的 {code("size='icon'")} 是形状（28 见方），不算尺寸档，照旧。
        </li>
      </ul>
      <h2>语义特征的词</h2>
      <Table
        head={['位置', '可选的词']}
        rows={[
          [
            '特征',
            'actionable（可点的）· editable（输入框）· selectable（可选的行、勾选、开关、分段）· content（文字）· separable（分隔线）· container（容器）· focused（焦点）· surface（面：sunken / base / raised / overlay）· status（状态语气）· tone（涨跌）· chart（图）· overlay（浮层的边与影子）',
          ],
          ['强调', 'bold · subtle（中间那档不写）'],
          ['属性', 'background · foreground · borderColor · outlineColor · outlineWidth · outlineOffset · shadow'],
          ['状态', 'hover · active · selected · selectedHover · filled · disabled（静止不写）'],
        ]}
      />
      <Src href="https://www.saltdesignsystem.com/salt/themes/design-tokens">Salt Design System · Design tokens</Src>
    </>
  )
}

function ThemingPage() {
  return (
    <>
      <Lede>别的项目用这套件、换成自己的样子：只覆盖变量。</Lede>
      <CodeBlock
        copyLabel="复制"
        copiedLabel="已复制"
        language="css"
        code={`/* 在 ui.css 之后引 */
:root {
  --accent: #3b82f6;          /* 强调色 */
  --bg-100: #0b0d12;          /* 地面 */
  --radius-control: 6px;      /* 控件圆角 */
  --font-sans: "Inter Variable", var(--font-sans);
}`}
      />
      <Table
        head={['想改', '覆盖', '别碰']}
        rows={[
          ['强调色', '--accent（或 --signal-orange）', '各件里的类'],
          ['底色与文字灰阶', '--bg-*、--ink-*、--line-*', '语义特征（它们引用这些）'],
          ['圆角、阴影', '--radius-*、--plate / --recess / --lift', '—'],
          ['字体', '--font-*，或用 RenderingSettings 让用户自己选', '文字档的字号（会破坏密度对齐）'],
          ['涨跌约定', 'data-updown，不改颜色值', '—'],
        ]}
      />
    </>
  )
}

// 圆角写 Graphite / Console 两个主题的值（tokens.json：Graphite 浮层 8 · 控件 6，Console 10 · 7，面板两边都是 0）。
const MATERIALS = [
  [
    'k-mat-card',
    '卡片',
    '--radius-control',
    '6 / 7',
    'surface-base（bg-100）',
    'separable-tertiary（line-100）',
    '—',
    '页面里的一张独立小卡：QuoteCard、MiniChart、SymbolInfo、SymbolOverview、CompanyProfile、SwapPanel、SwitchboardCard、HoverExpand、AnimatedTags 的框、WebSearch 的占位卡',
  ],
  [
    'k-mat-block',
    '内容块',
    '--radius-overlay',
    '8 / 10',
    'surface-base（bg-100）',
    'separable-tertiary（line-100）',
    '—',
    '对话流与文档里的一整块：AiPromptInput、AiDiff、AiToolCall、AiArtifact、AiApproval、AiTaskList、CodeBlock',
  ],
  [
    'k-mat-inset',
    '内嵌区',
    '--radius-control',
    '6 / 7',
    'container-secondary（bg-200）',
    'separable-tertiary（line-100）',
    '—',
    '卡片里再圈出的一块：AiPromptInput 的附件、TaskList 的行、WebSearch 的来源格',
  ],
  [
    'k-mat-overlay',
    '浮层',
    '--radius-overlay',
    '8 / 10',
    'surface-overlay（bg-400）',
    'overlay（7% 白）',
    '--k-overlay-shadow',
    '浮在页面上面的：Popover、菜单（DropdownMenu、ContextMenu、Menubar 都经 menuContainerClass）、HoverCard、NavigationMenu 的面板、RichPopover、Toast、AiContextMeter 的明细、WebSearch 的预览',
  ],
  [
    'k-panel',
    '面板',
    '--radius-panel',
    '0 / 0',
    'surface-raised（bg-300）',
    '--hairline',
    '--plate',
    '工作台里的一个面板：PanelFrame',
  ],
] as const

// 写成字符串而不是 JSX 文字：JSX 里换行会变成一个空格，中文中间会多出空格。
const MATERIAL_THEME_RULES = [
  '状态色盖在材质上：调用处加一个描边色的工具类就行（AiPromptInput 聚焦时 border-ink-4，Toast 左边 2px 色条是 border-l-2 加 TONE 色），不另起一套材质。',
  'Graphite（默认主题）下，Popover、下拉与右键菜单、Menubar、Select、HoverCard、对话框另由 graphite.css 按 data-slot 与 k-pop 换成玻璃：底 --glass-bg（96% 不透明的 #131313）、边 --glass-edge（10% 白）、模糊 --glass-blur（24px、饱和 1.7），阴影是顶部 1px 内高光加 --glass-shadow（#131）。',
  'k-mat-overlay 自己是实色：用它但不在那份选择器里的 RichPopover、Toast、AiContextMeter 明细、WebSearch 预览、NavigationMenu 面板，在 Graphite 下仍是实色。',
  'Graphite 下 --hairline 换成 line-100 的 70%（#131），面板的描边比 Console 淡。',
]

const MATERIAL_SOURCES = [
  '2026-11-19 清点 src/ 里手拼「圆角 + 描边 + 底色」的容器共 19 处、8 种组合；前三种占 14 处，原样收成上面三个类，换上后像素不变（#73）。',
  '2026-11-23 在 main（81228813，#131 之后）上重清，口径是同一个元素上同时写了圆角、非 0 的描边、不透明的底色（TSX 的 className / cn() 与 CSS 的同一条规则，不含材质类自己）：共 106 处。其中 49 处是控件与小件（按钮、输入框、下拉触发、芯片、标签、键帽、勾选、滑块把手、状态点），各有自己的件，不归材质；容器 57 处。',
  '这次换上材质类 14 处，值逐项相等、像素不变：k-mat-overlay 8 处（Popover、menuContainerClass、HoverCard、NavigationMenu 面板、RichPopover、Toast、AiContextMeter 明细、WebSearch 预览；后四处原来写 alpha-white-6、surface-4、--shadow-overlay，跟 overlay 特征是同一组值）；k-mat-card 5 处（QuoteCard、MiniChart、SymbolInfo、SymbolOverview、CompanyProfile，各自 CSS 里同值的三行删掉）；k-mat-block 1 处（AiPromptInput 外框）。现在 28 处容器用材质类。',
  '值已经等于配方、留到下一批再换的 3 处：OrderTicket 外框（= k-mat-card）、Calendar 的卡与 ListBox 带框（= k-mat-inset：container 边与 separable-tertiary 都是 line-100）。这几件 #103、#104 刚改过，避开并行的改动。',
  '还有 40 处容器不在配方里，没动，待用户定并进配方还是保留。重复两次以上的组合：surface-raised 底 + 7% 白边 + overlay 圆角（GlowHoverCard、TiltCard、ExpandableCards）；对话框（14px 圆角、raised 底、dialog 边与阴影：Dialog、SymbolSearch）；8% 白边 + 4% 白底（SwapPanel 两格）；8px 圆角 + 9% 白边 + container-tertiary 底（DecisionQueue、HypothesisLedger 的卡）。',
  '离配方只差一项的：Card（container-subtle 边，底按 variant）、a2ui 的 Command（overlay 圆角配 container-secondary 底）、.k-render（8px 写死，Console 下不等于 overlay 的 10）、.k-sm-cell（4px 写死，接近 inset）、TimeMachineStack（边是 separable-secondary 8%，浮层是 7%）、Select 的下拉（7px、compact 边与阴影）、Alert 与 Menubar 的条（container-subtle 边）。',
  '其余是单件自己的样子：MacTerminal、HolographicFoil、FolderReveal、FloatingNavbar、ExpandableNavbar、Dock 的条与提示、AnimatedFileUpload 的文件行、PixelBrushCanvas、ComponentCatalog 的缩略图、AiMessage 气泡、EventTimeline 两处、BrushStrip、Loading 两条、MarketHeatmap 悬停卡、NewsFeed 卡片版、PeerCards 主卡、Sparkline 提示、StrategyReport 读数格、Whiteboard 节点与分组。',
  '待用户定：Graphite 下 k-mat-overlay 要不要也上玻璃（把它加进 graphite.css 的玻璃选择器）。加了，上面「仍是实色」的五处跟着变玻璃，像素会变。',
  '待用户定：间距在中密度是 3 / 6 / 9 / 12 / 18，高密度是 2 / 4 / 6 / 8 / 12，要不要统一成 4px 体系。',
]

function MaterialsPage() {
  return (
    <>
      <Lede>材质 = 底色 + 描边 + 圆角（+ 阴影）的固定组合。做容器时挑一个材质类，不再手拼这四样。</Lede>
      <Table
        head={['类', '名字', '圆角（Graphite / Console）', '底色', '描边', '阴影', '用在']}
        rows={MATERIALS.map(([cls, name, radius, px, bg, border, shadow, use]) => [
          <code key="c">{cls}</code>,
          name,
          <span key="r">
            <code>{radius}</code> {px}
          </span>,
          bg,
          border,
          shadow,
          use,
        ])}
      />
      <h2>样子</h2>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16 }}>
        {MATERIALS.map(([cls, name]) => (
          <div key={cls} className={cls} style={{ width: 150, height: 84, padding: 12, position: 'relative' }}>
            <span className="k-text-caption">{name}</span>
          </div>
        ))}
      </div>
      <h2>规则</h2>
      <ul className="gal-list">
        <li>强弱从低到高：内嵌区 → 卡片 / 内容块 → 面板 → 浮层。只有面板与浮层带阴影，页面里的卡片不加阴影。</li>
        <li>
          嵌套时里面的圆角比外面小一档：内容块（overlay 圆角）里放卡片或内嵌区（control 圆角），再往里用
          --radius-inner。
        </li>
        <li>材质类只定这四样；内边距、宽高、排布照旧用工具类写在调用处。</li>
        <li>类都包在 :where() 里（优先级 0），调用处的工具类能压过；要改整套样子去改 token，不在各件里另调。</li>
        <li>输入框的材质在 Input（editable 特征），不在这张表里；读数窗在 Lcd。</li>
        {MATERIAL_THEME_RULES.map((rule) => (
          <li key={rule}>{rule}</li>
        ))}
      </ul>
      <h2>出处与没收进来的</h2>
      <ul className="gal-list">
        {MATERIAL_SOURCES.map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>
    </>
  )
}

export const MORE_PAGES = {
  developing: { title: '开发接入', section: 'start', Body: DevelopingPage },
  styling: { title: '样式引入', section: 'start', Body: StylingPage },
  size: { title: '尺寸', section: 'foundations', Body: SizePage },
  duration: { title: '时长与动效', section: 'foundations', Body: DurationPage },
  modes: { title: '主题与模式', section: 'foundations', Body: ModesPage },
  responsiveness: { title: '响应式', section: 'foundations', Body: ResponsivenessPage },
  cursor: { title: '光标', section: 'foundations', Body: CursorPage },
  assets: { title: '图标与资源', section: 'foundations', Body: AssetsPage },
  dataviz: { title: '数据可视化', section: 'foundations', Body: DataVizPage },
  materials: { title: '材质', section: 'foundations', Body: MaterialsPage },
  'token-naming': { title: 'Token 命名', section: 'tokens', Body: NamingPage },
  theming: { title: '主题接入', section: 'tokens', Body: ThemingPage },
} as const
