// SPDX-License-Identifier: MIT
// #460 图纸原语的演示：SheetFrame、Dimension、Leader / Leaders、ScaleBar、HatchFill，以及每件的最坏情况（break-ui：超长中文、超长数字、负数、缺值、挤在一处）。
// 数据是中性的工件尺寸与图号，不是哪个产品的页面。各块的 *Example / *WorstCase 也给组件截图用（browser/sheet.browser.test.tsx）。
import type { ReactNode } from 'react'
import { Dimension, HatchFill, Leader, Leaders, ScaleBar, SheetFrame, sheetNumber } from '../../src/index.ts'

const FIELDS = [
  { label: '图号', value: 'KT-0460-02' },
  { label: '页码', value: sheetNumber(2, 3) },
  { label: '文件号', value: 'F-2026-0117' },
]

/** 一张示意零件：外框、剖面、孔。坐标是 viewBox 里的用户单位（1 单位 = 1 mm × 2）。 */
function PartDrawing() {
  return (
    <svg
      viewBox="0 0 360 200"
      width="100%"
      style={{ maxWidth: 360, display: 'block' }}
      role="img"
      aria-label="零件正视图示意"
    >
      <HatchFill>
        <rect x={60} y={50} width={160} height={90} />
      </HatchFill>
      <rect x={60} y={50} width={160} height={90} fill="none" stroke="var(--k-content-primary-foreground)" />
      <circle
        cx={140}
        cy={95}
        r={22}
        fill="var(--k-container-primary-background)"
        stroke="var(--k-content-primary-foreground)"
      />
      <Dimension from={[60, 50]} to={[220, 50]} offset={-20} label="80.00 mm" />
      <Dimension from={[220, 50]} to={[220, 140]} orientation="vertical" offset={20} label="45.00" />
      <Leader anchor={[158, 80]} at={[270, 40]} label="Ø 22 通孔" />
      <ScaleBar x={60} y={172} pxPerUnit={2} length={40} ticks={{ unit: 'mm' }} aria-label="比例尺 0 到 40 mm" />
    </svg>
  )
}

export function SheetFrameExample() {
  return (
    <div
      className="gal-stack"
      style={{ display: 'flex', flexDirection: 'column', width: '100%', maxWidth: 520, gap: 24, padding: 8 }}
    >
      <SheetFrame title="轴承座 · 正视图" subtitle="比例 1:2 · 单位 mm" fields={FIELDS}>
        <PartDrawing />
      </SheetFrame>
      <SheetFrame variant="double" size="small" title="double · small" fields={FIELDS.slice(0, 2)}>
        <p className="gal-note">正文槽放任意内容。</p>
      </SheetFrame>
      <SheetFrame variant="bare" size="large" title="bare · large" subtitle="没有外边，只留对位标记与标题栏的分隔线">
        <p className="gal-note">正文槽放任意内容。</p>
      </SheetFrame>
    </div>
  )
}

export function SheetFrameWorstCase() {
  return (
    <div
      className="gal-stack"
      data-testid="sheet-frame-worst"
      style={{ display: 'flex', flexDirection: 'column', width: 300, gap: 24, padding: 8 }}
    >
      <SheetFrame
        title="二级减速器箱体（含轴承座、油封槽与放油螺塞孔）剖面详图 · 修订第三版"
        subtitle="比例 1:2.5 · 单位 mm · 未注公差按 GB/T 1804-m"
        fields={[
          { label: '图号', value: 'KT-0460-02-REV-C-000123' },
          { label: '页码', value: sheetNumber(12, 128) },
          { label: '文件号', value: 'F-2026-0117-0000000042' },
          { label: '材料', value: 'HT250' },
        ]}
      >
        <p className="gal-note">300px 宽：标题折行，字段整格换行，数字不截断。</p>
      </SheetFrame>
      <SheetFrame title="" fields={[{ label: '页码', value: sheetNumber(1, 1) }]}>
        {null}
      </SheetFrame>
    </div>
  )
}

const svgBox = (width: number, height: number, label: string, children: ReactNode) => (
  <svg
    width={width}
    height={height}
    viewBox={`0 0 ${width} ${height}`}
    role="img"
    aria-label={label}
    style={{ overflow: 'visible' }}
  >
    {children}
  </svg>
)

const guide = (x1: number, y1: number, x2: number, y2: number) => (
  <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="var(--k-separable-primary-borderColor)" strokeDasharray="2 2" />
)

export function DimensionExample() {
  return (
    <div className="gal-stack" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {svgBox(
        420,
        150,
        '尺寸线示例',
        <>
          <rect x={40} y={60} width={200} height={60} fill="none" stroke="var(--k-content-primary-foreground)" />
          <Dimension from={[40, 60]} to={[240, 60]} offset={-24} label="100.00 mm" />
          <Dimension from={[40, 120]} to={[240, 120]} offset={18} label="100.00" stop="arrow" />
          <Dimension from={[240, 60]} to={[240, 120]} orientation="vertical" offset={24} label="30.00" stop="slash" />
          <Dimension from={[320, 30]} to={[400, 30]} label="40" stop="arrow" />
        </>,
      )}
    </div>
  )
}

export function DimensionWorstCase() {
  return (
    <div
      className="gal-stack"
      data-testid="dimension-worst"
      style={{ display: 'flex', flexDirection: 'column', gap: 8 }}
    >
      <p className="gal-note">最坏情况：中文长标签、超长数字、负数、缺值、两端很近（读数挪到线外）、竖向放不下。</p>
      {svgBox(
        520,
        250,
        '尺寸线最坏情况',
        <>
          {guide(20, 10, 20, 240)}
          <Dimension from={[20, 24]} to={[400, 24]} label="公称直径（含公差带）Ø 120.000 ±0.025 mm" />
          <Dimension from={[20, 64]} to={[400, 64]} label="−12,345,678.90123456 mm" stop="arrow" />
          <Dimension from={[20, 104]} to={[180, 104]} label="−0.75" stop="slash" />
          <Dimension from={[20, 144]} to={[180, 144]} label={null} />
          <Dimension from={[20, 184]} to={[56, 184]} label="公称尺寸 18.000 mm" stop="arrow" />
          <Dimension from={[440, 200]} to={[440, 240]} orientation="vertical" label="−1,234.5678" />
          <Dimension from={[490, 100]} to={[490, 240]} orientation="vertical" label="公称 70.00" stop="arrow" />
        </>,
      )}
    </div>
  )
}

const ANCHORS = [
  { id: 'a', anchor: [120, 60] as const, label: 'A 基准面' },
  { id: 'b', anchor: [128, 70] as const, label: 'B 倒角 C1' },
  { id: 'c', anchor: [136, 64] as const, label: 'C Ø 8 通孔' },
  { id: 'd', anchor: [260, 66] as const, label: 'D 键槽 6×4' },
  { id: 'e', anchor: [270, 72] as const, label: 'E Ra 1.6' },
]

export function LeaderExample() {
  return (
    <div className="gal-stack" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {svgBox(
        400,
        140,
        '引线示例',
        <>
          <rect x={100} y={40} width={200} height={60} fill="none" stroke="var(--k-content-primary-foreground)" />
          <Leaders items={ANCHORS} bounds={{ x: 0, y: 0, width: 400, height: 140 }} aria-label="零件标注" />
        </>,
      )}
      {svgBox(
        400,
        70,
        '单条引线',
        <>
          <Leader anchor={[60, 50]} at={[120, 20]} label="标签在右" />
          <Leader anchor={[340, 50]} at={[280, 20]} label="标签在左" />
        </>,
      )}
    </div>
  )
}

const CROWD = [
  { id: '1', anchor: [200, 80] as const, label: '轴承座安装面（精加工，平面度 0.02）' },
  { id: '2', anchor: [202, 82] as const, label: '−12,345,678.90123456' },
  { id: '3', anchor: [204, 84] as const, label: null },
  { id: '4', anchor: [206, 86] as const, label: '−0.75 mm' },
  { id: '5', anchor: [208, 88] as const, label: '油封槽 Ø 52 H8', side: 'right' as const },
  { id: '6', anchor: [210, 90] as const, label: '放油螺塞 M16×1.5', side: 'right' as const },
  { id: '7', anchor: [212, 92] as const, label: '工件号 KT-0460-02-REV-C', side: 'right' as const },
  { id: '8', anchor: [214, 94] as const, label: 'Ra 0.8', side: 'right' as const },
  { id: '9', anchor: [216, 96] as const, label: '螺纹孔 4×M8 深 12', side: 'right' as const },
  { id: '10', anchor: [218, 98] as const, label: '销孔 2×Ø 6 H7', side: 'right' as const },
  { id: '11', anchor: [220, 100] as const, label: '放不下的第十一条', side: 'right' as const },
  { id: '12', anchor: [222, 102] as const, label: '放不下的第十二条', side: 'right' as const },
]

export function LeaderWorstCase() {
  return (
    <div className="gal-stack" data-testid="leader-worst" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <p className="gal-note">
        最坏情况：十二条引线挤在 22px 见方里，有中文长标签、超长数字、负数、缺值；bounds 只有 420 ×
        130，右列放不下的两条不画（data-overflow 记个数）。
      </p>
      {svgBox(
        420,
        130,
        '引线最坏情况',
        <>
          <rect
            x={0.5}
            y={0.5}
            width={419}
            height={129}
            fill="none"
            stroke="var(--k-separable-secondary-borderColor)"
          />
          <Leaders items={CROWD} bounds={{ x: 0, y: 0, width: 420, height: 130 }} aria-label="挤在一处的标注" />
        </>,
      )}
    </div>
  )
}

export function ScaleBarExample() {
  return svgBox(
    360,
    90,
    '比例尺示例',
    <>
      <ScaleBar x={10} y={10} pxPerUnit={4} length={80} ticks={{ unit: 'mm' }} aria-label="比例尺 0 到 80 mm" />
      <ScaleBar
        x={10}
        y={50}
        pxPerUnit={0.32}
        length={1000}
        ticks={{ segments: 5, unit: 'm' }}
        aria-label="比例尺 0 到 1000 m"
      />
    </>,
  )
}

export function ScaleBarWorstCase() {
  return (
    <div
      className="gal-stack"
      data-testid="scale-bar-worst"
      style={{ display: 'flex', flexDirection: 'column', gap: 8 }}
    >
      <p className="gal-note">最坏情况：十段挤在 120px、超长数字、小数单位、只有一段；像素每单位不是正数时不画。</p>
      {svgBox(
        360,
        170,
        '比例尺最坏情况',
        <>
          <ScaleBar x={10} y={10} pxPerUnit={1.2} length={100} ticks={{ segments: 10, unit: 'mm' }} aria-label="十段" />
          <ScaleBar
            x={10}
            y={50}
            pxPerUnit={0.000025}
            length={12_000_000}
            ticks={{ segments: 4, unit: '公里' }}
            aria-label="超长数字"
          />
          <ScaleBar
            x={10}
            y={90}
            pxPerUnit={2000}
            length={0.125}
            ticks={{ segments: 5, unit: 'μm' }}
            aria-label="小数"
          />
          <ScaleBar x={10} y={130} pxPerUnit={1.5} length={30} ticks={{ segments: 1, unit: 'mm' }} aria-label="一段" />
        </>,
      )}
    </div>
  )
}

export function HatchFillExample() {
  return svgBox(
    360,
    110,
    '斜线填充示例',
    <>
      <HatchFill>
        <rect x={10} y={10} width={100} height={90} />
      </HatchFill>
      <HatchFill angle={-45}>
        <rect x={110} y={10} width={100} height={90} />
      </HatchFill>
      <rect x={10.5} y={10.5} width={200} height={89} fill="none" stroke="var(--k-content-primary-foreground)" />
      <line x1={110.5} y1={10} x2={110.5} y2={100} stroke="var(--k-content-primary-foreground)" />
      <HatchFill>
        <path d="M240 100 L290 10 L350 100 Z" />
      </HatchFill>
      <path d="M240 100 L290 10 L350 100 Z" fill="none" stroke="var(--k-content-primary-foreground)" />
    </>,
  )
}

function SheetFrameDemo() {
  return (
    <>
      <SheetFrameExample />
      <SheetFrameWorstCase />
    </>
  )
}

function DimensionDemo() {
  return (
    <>
      <DimensionExample />
      <DimensionWorstCase />
    </>
  )
}

function LeaderDemo() {
  return (
    <>
      <LeaderExample />
      <LeaderWorstCase />
    </>
  )
}

function ScaleBarDemo() {
  return (
    <>
      <ScaleBarExample />
      <ScaleBarWorstCase />
    </>
  )
}

export const SHEET_DEMOS = {
  'sheet-frame': SheetFrameDemo,
  dimension: DimensionDemo,
  leader: LeaderDemo,
  'scale-bar': ScaleBarDemo,
  'hatch-fill': HatchFillExample,
} as const
