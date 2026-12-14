// SPDX-License-Identifier: MIT
// #460 M1 图纸原语的页数据；接在 registry.ts 的 PAGES 里。外框在布局组，四件标注在读数组。
import type { DocPage } from './registry.ts'

export const SHEET_PAGES: readonly DocPage[] = [
  {
    id: 'sheet-frame',
    group: 'layout',
    cardHeight: 620,
    title: 'SheetFrame 图纸外框',
    summary:
      '页面级的图纸外框：四角十字对位标记（十字加 r=3 的圆，中心压在外框角上），正文槽，底边标题栏——标题与副标题在左，字段（图号、页码、文件号……）在右一格一项，值用 LCD 等宽字、tabular 数字。外观只由 variant 定（default 一道细边、double 内缩 5px 再一道、bare 不画边），尺寸三档只改内距与标记：small 12 / 10px、default 16 / 12px、large 24 / 16px（标题换 title 字号）。文字全由调用方传，页码用 sheetNumber(2, 3) 得「02 / 03」。',
    exports: ['SheetFrame', 'sheetNumber'],
    propParts: [
      {
        part: 'SheetFrame',
        note: '7 个 props，零值即默认：title、subtitle、fields（{ label, value }[]）、variant、size、children、className。根是 section，读屏名取 title。',
      },
      {
        part: 'sheetNumber(index, total)',
        note: '补零到总页数的位数、至少两位：sheetNumber(2, 3) = 「02 / 03」，sheetNumber(12, 128) = 「012 / 128」；不是正整数时原样写。',
      },
    ],
    states: [
      'default：1px 外边（separable primary），标题栏上一道同色分隔线，字段之间 1px secondary 竖线。',
      'double：外边内再画一道 secondary 细线（outline，内缩 5px），不占布局。',
      'bare：外边透明，只留对位标记与标题栏分隔线。',
      '窄容器：标题折行（overflow-wrap: anywhere），字段整格换行，字段值不折行、不截断。',
      '标记的中心压在外框角上、往外伸出半个标记（5–8px）：外层要留出这块空，或别给外层 overflow: hidden。',
    ],
    donts: [
      '不要在包里或调用处写死「SHEET」「DWG NO.」这类英文套话：字段名由调用方按界面语言传。',
      '不要拿它当普通卡片（用 Panel / Card）：它是整页或整张图的外框。',
    ],
    composition:
      'SheetFrame（section[aria-labelledby=标题]）\n  svg.k-sheet-mark × 4（aria-hidden）\n  div.k-sheet-body（children）\n  footer.k-sheet-titleblock\n    div.k-sheet-heading（p.k-sheet-title、p.k-sheet-subtitle）\n    dl.k-sheet-fields\n      div.k-sheet-field × 字段（dt 字段名、dd 值）',
    keys: [],
  },
  {
    id: 'dimension',
    group: 'readouts',
    cardHeight: 460,
    title: 'Dimension 尺寸线',
    summary:
      '工程图的尺寸标注，画在调用方的 <svg> 里：两点之间水平或竖直的一段，两端止挡（tick 垂直短线 8px、arrow 7×5 实心箭头、slash 45° 斜线），offset 不为 0 时从两点各引一条界线（离点 2px 起、越过尺寸线 3px）。读数在中间把线截断，两侧各留 4px：读数宽度在 layout effect 里用 getBBox 量（字体加载完再量一次），不按字数猜；两端之间放不下「读数 + 8 + 两个止挡」时读数挪到线外（横向在右端外、竖向在上端外），线不断开。读数是 LCD 等宽字、11px、tabular 数字；缺值画「—」。',
    exports: ['Dimension'],
    propParts: [
      {
        part: 'Dimension',
        note: 'from / to 是被量的两点；orientation 量横向还是竖向；offset 横向负数在上、竖向负数在左；label 是调用方格式化好的读数（数与单位），null 画「—」；aria-label 省略用 label。坐标不是有限数时不画。',
      },
    ],
    states: [
      '读数在线内（data-label-place=inline）：线断成两段，读数居中，两侧各 4px 空。',
      '读数在线外（data-label-place=outside）：两端太近或读数太长；线完整，读数从止挡外 4px 起写。',
      '竖向：读数转 -90°，从下往上读。',
    ],
    donts: [
      '不要在 label 里放没格式化的浮点数（0.30000000000000004）：数与单位由调用方按精度写好。',
      '一条尺寸线只标一个量；斜向距离先投影成横竖两条。',
    ],
    composition:
      'Dimension（g[role=img]，aria-label）\n  line.k-dim-ext × 0–2（界线）\n  line.k-dim-line × 1–2（尺寸线，读数处断开）\n  path.k-dim-stop / k-dim-arrow × 2（止挡）\n  text.k-dim-label（读数）',
    keys: [],
  },
  {
    id: 'leader',
    group: 'readouts',
    cardHeight: 470,
    title: 'Leader 引线',
    summary:
      '从锚点（r=2 实心圆点）拉一条折线到标签：先斜到「肩」，再平 8px 到标签，标签离线端 4px。Leader 是一条，标签那一端由调用方给（在锚点右边就往右写，否则往左）；Leaders 是一组：量每个标签的宽高（getBBox），交给纯函数 layoutLeaders 排开——左右各一列（左列右对齐到左侧锚点最左 x − 12，右列左对齐到右侧锚点最右 x + 12），两列横向会相交时退成一列；列内按标签中线对锚点排序，前推、后推各一遍，相邻间隔 4px。标签框两两不相交、全在 bounds 里，总高放不下的按排序靠后的先藏，个数写在 data-overflow 上。',
    exports: ['Leader', 'Leaders', 'layoutLeaders'],
    propParts: [
      {
        part: 'Leader',
        note: 'anchor、at（标签那一端）、label（null 画「—」）、aria-label。',
      },
      {
        part: 'Leaders',
        note: 'items（{ id, anchor, label, side?, aria-label? }，id 要唯一）、bounds（标签框只能放的矩形）、aria-label（这一组的读屏名）、layout（gap 默认 12、spacing 默认 4）。',
      },
      {
        part: 'layoutLeaders(items, bounds, options?)',
        note: '纯函数：items 带量好的 width / height，返回同次序的 { id, x, y, width, height, side, hidden }。与输入次序无关（排序键 期望 y、锚点 x、id），同样输入同样输出；性质测试在 src/katana/leader-model.test.ts（fast-check，每条 300 例）。',
      },
    ],
    states: [
      'side 省略或 auto：锚点在 bounds 左半边放左列，右半边放右列；给了 left / right 就照给的。',
      '挤在一处：同列的标签竖向错开，第一条中线对着锚点，后面的往下排；排到底就整体往上推。',
      '放不下：比 bounds 宽，或这一列总高放不下的那几条不画；data-overflow 写个数。',
    ],
    donts: [
      '不要拿它代替图例：几条以上同类的标注用 ChartLegend。',
      '标签不要放整句说明：长说明放在图下面，引线只写编号或短名。',
    ],
    composition:
      'Leaders（g[role=group]，aria-label，data-overflow）\n  Leader × 条（g[role=img]，aria-label）\n    polyline.k-leader-line\n    circle.k-leader-dot\n    text.k-leader-label',
    keys: [],
  },
  {
    id: 'scale-bar',
    group: 'readouts',
    cardHeight: 330,
    title: 'ScaleBar 比例尺',
    summary:
      '一条 4px 高的分段条，黑白相间（实段填主字色，空段只描边），刻度短线 3px，刻度字在下方：条长 = length × pxPerUnit。刻度字的宽是量出来的：起点字靠左、终点字（连单位）靠右、中间居中；中间每隔几个写一个，使相邻写字的刻度至少隔 1.5 个最宽的字加 8px，离终点字不到 8px 的不写；整条短到放不下起点字与终点字时只写终点。字是 LCD 等宽、10px、tabular，次级字色，单位跟在终点数后。',
    exports: ['ScaleBar'],
    propParts: [
      {
        part: 'ScaleBar',
        note: 'x / y 是条左上角；pxPerUnit 每单位多少像素；length 代表多少单位；segments 默认 4；unit 是调用方的字；format 默认 6 位有效数字；aria-label 必给。pxPerUnit、length 不是正的有限数时不画。',
      },
    ],
    states: ['段很窄：中间刻度隔几个写一个，终点总写。', '只有一段：两头各一个字，放不下时只写终点。'],
    donts: ['坐标轴上有刻度的图不再加比例尺；它给没有轴的示意图与图纸用。'],
    composition:
      'ScaleBar（g[role=img]，aria-label）\n  rect.k-scalebar-seg × 段（data-filled 交替）\n  line.k-scalebar-tick × 段 + 1\n  text.k-scalebar-label × 段 + 1（tspan.k-scalebar-unit）',
    keys: [],
  },
  {
    id: 'hatch-fill',
    group: 'readouts',
    cardHeight: 150,
    title: 'HatchFill 斜线填充',
    summary:
      '把 children 里的任意 SVG 形状（rect、path、polygon）填成剖面线，节奏同 token --hatch：1px 线、6px 周期、45°（「/」），线色默认分隔线 tertiary（与 --hatch 同色），--hatch-fill-color 可覆盖；angle 给 -45（「\\」）区分相邻的第二种剖面，0 横线、90 竖线。线的 display 读 --chart-fill-hatch（与 DotFill 的纹理开关同一个变量），缺省显示。纯装饰，对读屏隐藏。',
    exports: ['HatchFill'],
    propParts: [
      {
        part: 'HatchFill',
        note: 'children 是要填的形状（不要给它们写 fill，轮廓另画）；angle 45 / -45 / 0 / 90；pattern 的 id 用 useId 生成，同页多个互不冲突。',
      },
    ],
    states: ['默认 45° 斜线；-45° 与它相邻时一眼分得开。'],
    donts: ['不要拿斜线填数据面（面积图、条形）：数据面用 DotFill 的点阵；斜线留给剖面、不可用区与占位。'],
    composition:
      'HatchFill（g[aria-hidden]）\n  defs > pattern（line.k-hatchfill-line）\n  g[fill=url(#pattern)]（children）',
    keys: [],
  },
]
