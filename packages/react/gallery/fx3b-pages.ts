// SPDX-License-Identifier: MIT
// #391 第三批 fx（B）的两页页数据；接在 registry.ts 的 PAGES 里（动效组，#387 两批后面）。出处 vibedesign.tips 005 / 024。
import type { DocPage } from './registry.ts'

export const FX3B_PAGES: readonly DocPage[] = [
  {
    id: 'drag-ripple',
    group: 'motion',
    cardHeight: 300,
    title: 'DragRipple 拖拽重排',
    summary:
      '可拖拽重排的一列（竖排）或一行（横排），做法照 vibedesign.tips 005。按住挪过 4px 起拖：被拖项跟手，竖排往旁边让 16px 并缩到 0.9，横排往上抬自身高度的 0.6；原槽位收起，后面的项前移「它到下一项」的距离。落点 = 剩下各项原来的中线有几条在被拖项中心之前；落点线 2px、文字色 15%，从中间长出来，换缝时滑过去，落回原处不画。线两侧的项涟漪让位：离线第 n 项位移 A × 0.7^n（A 默认 8px，图标用 10），线前的往前、线后的往后，晚 n 个 --stagger，--dur-snappy / --ease-snappy（令牌）。松手：只挪被拖项，其余用 FLIP 从看到的位置弹到新位置（--dur-reorder / --ease-snappy）；Esc 或放到框外（四周放宽一个交叉轴长度）取消，全部弹回。',
    exports: ['DragRipple'],
    propParts: [
      {
        part: 'DragRipple',
        note: '泛型：value / defaultValue / onValueChange 是项的数组，getKey 给稳定的 key，renderItem 画每一项。项里的按钮、链接、输入框上按下不起拖。',
      },
    ],
    states: [
      '抓手（给了 labels.handle）：每行左边一个抓手，只有它能起拖，触屏也能拖；行自带底与边，行里的按钮照常点。自选、面板、指标的顺序用这种。行为照 Arc reorderable-list（MIT）。',
      '静止：每项可聚焦（一个 Tab 停点，方向键在项之间走），指针是抓手。',
      '拿起（data-lifted=pointer / keyboard）：被拖项浮起跟手；键盘拿起时停在落点线上，挪动走 --dur-snappy。',
      '涟漪：落点线两侧的项按 A × 0.7^n 让开，近的先动；落点就是原处时没有线、没有涟漪。',
      '放下：顺序改了调 onValueChange，各项弹到新位置；aria-live 播报新位置。',
      '取消：Esc、松手在框外、键盘拿起后焦点离开，都弹回原样。',
      '减少动态效果：涟漪位移乘 --k-motion 归零，只留落点线；被拖项照样跟手。',
    ],
    donts: [
      '不要用在会自己按数值排序的表上（行情、排行榜）：排序列开着时挪不动，用 DataGrid 的行序。',
      '项里不要放整块可点区域：按下就起拖，单击会被吃掉；可点的部分用 button。',
      '没有抓手时触屏不起拖（会抢走滚动），触屏上要重排就给 labels.handle。',
    ],
    composition:
      'DragRipple（div[role=list]，aria-label=label）\n  div.k-drag-ripple-item[role=listitem] × 项（tabIndex 轮转）\n    renderItem(项)\n  span.k-drag-ripple-line（aria-hidden，落点线）\n  span.sr-only（键盘说明，aria-describedby）\n  span.sr-only[role=status]（播报）',
    keys: [
      ['Space', '拿起；拿起后放下'],
      ['↑ / ↓（横排 ← / →）', '没拿起时换焦点；拿起后挪落点'],
      ['Home / End', '到第一个 / 最后一个'],
      ['Enter', '拿起后放下'],
      ['Esc', '取消，放回原处'],
      ['抓手上 ↑ / ↓（横排 ← / →）', '直接挪一格，焦点留在这个抓手上；上面几个键只用于没有抓手的列表'],
      ['抓手上 Home / End', '直接挪到第一位 / 最后一位'],
    ],
  },
  {
    id: 'image-loading',
    group: 'motion',
    cardHeight: 280,
    title: 'ImageLoading 生成图加载',
    summary:
      '生成图的等待与出图，做法照 vibedesign.tips 024。等待时一片方点阵（点距 20px，居中）按九种图案之一呼吸：涟漪 ripple、fBm 呼吸 fbm（默认）、双螺旋 helix、静电颗粒 grain、螺旋臂 spiral、域扭曲 warp、正弦等离子 plasma、光带 band、雪花 snow；每点的亮度 v ∈ [0, 1] 由图案算，点半径 0.55px → 15% 点距、不透明度 0.1 → 1，靠边乘 0.45 + 0.55 × smoothstep(8, 72, 离边距离)。噪声是 4 个八度的值噪声 fBm（尺度 180px），时间轴按 period（默认 20 秒）绕回，原作里的角频率、扫带周期、雪的下落都取整到 period 里整圈，所以图案每 period 秒（除以呼吸倍数）精确重复一次。图解码完（image.decode）才出图：半调显影，每点取格内平均色，半径前一半按暗度先后长到半个点距（相切），后一半一起长到半对角线（铺满）；原图后一半从约 6.5px 的模糊对焦淡上来，同时从 1 + zoom（默认 10%）缩回原大。显影时长 = --dur-enter × revealMs / 1200（默认 1400ms），进度走 --ease-settle。各图案自带 024 的默认值（点距、点大小、尺度、呼吸、显影时长、放大）。',
    exports: ['ImageLoading', 'LOADING_PATTERNS', 'PATTERN_SETTINGS'],
    propParts: [
      {
        part: 'ImageLoading',
        note: 'src 要同源或 data: 地址才能取色；读不了像素就跳过半调直接淡入。settings 只覆盖要改的几项，其余用该图案的默认值。',
      },
    ],
    states: [
      '等待（aria-busy）：点阵淡入（--dur-gentle）后按图案呼吸；屏外与标签页隐藏时停。',
      '显影：进度 R 0 → 1，网点半径单调变大，R = 0.5 全部相切，R = 1 铺满；原图后一半对焦。',
      '完成（data-revealed）：原图在上，调 onRevealed。',
      '很快就好（data-fast）：离开始等不到 300ms 就解码完，不放点阵，原图 --dur-gentle 淡入。',
      '出错（data-status=error）：点阵停在当前帧，说明与重试由调用方放在旁边。',
      '减少动态效果：图案停在 t = 0，出图直接淡入，不放大。',
    ],
    donts: [
      '不要拿它当进度条：呼吸不代表进度。',
      '一屏几十个同时等时别都用 warp：它一个点要算 6 次 fBm，用 fbm 或 grain。',
      '框小于两个点距时看不出图案：小缩略图用 Skeleton。',
    ],
    composition: 'ImageLoading（div[role=img]，aria-label=alt）\n  canvas（aria-hidden，点阵）\n  img（alt 空，原图）',
    keys: [],
  },
]
