// SPDX-License-Identifier: MIT
// #460 M1 图纸原语与 DataGrid 作废行的「怎么用 / 无障碍」。
import type { GuidanceMap } from './types'

const sheet: GuidanceMap = {
  'sheet-frame': {
    aliases: ['Drawing frame', 'Title block', 'Sheet border', '图框', '标题栏'],
    use: [
      '整页的图纸、规格页、可打印的报告页：要一眼看出「这是第几张、哪份文件」的地方。',
      '字段放图号、页码、文件号、材料、日期这类短值；值是数字或编号时自动等宽对齐。',
      '尺寸三档按页面密度选：面板里 small，整页 default，展示或打印 large。',
    ],
    avoid: ['普通内容块用 Panel / Card；标题栏只放元数据，不放操作按钮。'],
    a11y: [
      '根是 section，aria-labelledby 指向标题，读屏读作一个有名字的区域。',
      '四角对位标记 aria-hidden、不可聚焦；字段是 dl / dt / dd，读作「名：值」。',
      '标题为空时区域没有名字：调用方要么给标题，要么别用这个件。',
    ],
  },
  dimension: {
    aliases: ['Dimension line', 'Measurement annotation', '尺寸标注'],
    use: [
      '图纸与示意图上标长度、间距、孔径；图表上标两个点之间的差（区间宽、价差）也可以，坐标用图自己的坐标系。',
      '读数由调用方按精度与单位写好（「80.00 mm」）；同一张图里的读数用同一位数。',
      '两端太近时不用自己挪：件会把读数放到线外。',
    ],
    avoid: ['图上已有坐标轴能读出的距离不再标；斜向距离拆成横竖两条。'],
    a11y: [
      '整条是 g[role=img]，读屏名默认是读数；读数是缩写或只有数字时，用 aria-label 写全（「宽度 80 毫米」）。',
      '线与止挡是次级字色、读数是主字色，都读 characteristics，两个主题下对比度跟正文一致。',
    ],
  },
  leader: {
    aliases: ['Callout', 'Leader line', 'Annotation label', '引出线', '指引线'],
    use: [
      '给图上的点、零件、事件挂短标签；一处多条时用 Leaders，标签自动排开、不重叠、不出界。',
      'bounds 给绘图区或图纸正文：标签只会落在里面。',
      '放不下的会被藏起（data-overflow 记个数）：标签多时缩短文字或把 bounds 放大，不要指望它全画。',
    ],
    avoid: ['十几条以上的标注改用编号加图下的清单。'],
    a11y: [
      '每条是 g[role=img]，读屏名默认是标签字；一组是 g[role=group]，名字由调用方给（aria-label 必填）。',
      '被藏起的标签不在可访问树里：重要的信息不要只放在引线标签上。',
    ],
  },
  'scale-bar': {
    aliases: ['Scale bar', 'Graphic scale', '比例尺'],
    use: ['没有坐标轴的示意图、图纸、地图式的视图上标比例；pxPerUnit 跟着视图的缩放一起变。'],
    avoid: ['有轴的图表不用。'],
    a11y: ['g[role=img]，aria-label 必填，写全范围与单位（「比例尺 0 到 40 毫米」）。'],
  },
  'hatch-fill': {
    aliases: ['Hatch pattern', 'Section lines', '剖面线'],
    use: ['剖面、不可用区间、占位块；相邻两种剖面一个 45°、一个 -45°。'],
    avoid: ['数据面用 DotFill 点阵，不用斜线。'],
    a11y: ['纯装饰，aria-hidden；它表示的意思要在旁边写字或在图例里说，不能只靠纹理。'],
  },
}

export default sheet
