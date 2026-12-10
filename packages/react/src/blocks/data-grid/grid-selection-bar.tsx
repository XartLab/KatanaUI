// SPDX-License-Identifier: MIT
/**
 * Selection bar of DataGrid: "N selected", the caller's bulk actions and Clear, laid over the header in place.
 * DataGrid 的选中栏（#355）：表头原地换成「N 已选」+ 批量操作 + 清除。
 */
import type { CSSProperties, KeyboardEvent, MouseEvent, ReactNode, Ref } from 'react'

// 几何（文档站「设计决策 · 状态切换」、模式「批量操作」）：栏绝对定位在 .k-grid 左上角，高度等于表头高、宽度等于滚动区的可视宽，
// 盖在表头那一行上；不进排版，所以表体不下移、列宽不变。表格（role=grid）的子元素只能是行，所以栏在表格外、跟「+N 列」胶囊同一层。
// 排布：计数在左（等宽数字），批量操作与「清除」靠右；计数从 9 变 10 变宽时，右边的按钮不动。
// 动效（theme/data-grid.css）：栏与表头交叉淡入淡出，进场 --dur-hover / --ease-hover 加 2px 下落（乘 --k-motion），退场 --dur-exit / --ease-exit；
// 键盘换的选择（.k-grid[data-instant]）直接到位。
// 收起时栏仍挂着（退场要淡出），内容停在最后一次非空的选择上（不闪「0 已选」），并 inert：不进 Tab 序列、读屏不念。

type GridSelectionBarProps = {
  open: boolean
  /** 计数文案（已按宿主文案写好）。 */
  countText: string
  actions: ReactNode
  clearLabel: string
  height: number
  /** 滚动区的可视宽（不含纵向滚动条）；没量到时撑满 .k-grid。 */
  width: number
  onClear: (event: MouseEvent<HTMLButtonElement>) => void
  onKeyDown: (event: KeyboardEvent<HTMLDivElement>) => void
  ref?: Ref<HTMLDivElement>
}

export function GridSelectionBar({
  open,
  countText,
  actions,
  clearLabel,
  height,
  width,
  onClear,
  onKeyDown,
  ref,
}: GridSelectionBarProps) {
  return (
    <div
      ref={ref}
      role="group"
      aria-label={countText}
      className="k-grid-selection"
      data-slot="grid-selection-bar"
      data-open={open}
      inert={!open}
      style={{ height, ...(width > 0 ? { width, right: 'auto' } : undefined) } as CSSProperties}
      onKeyDown={onKeyDown}
    >
      <span className="k-grid-selection-count" data-slot="grid-selection-count" title={countText}>
        {countText}
      </span>
      <div className="k-grid-selection-actions" data-slot="grid-selection-actions">
        {actions}
      </div>
      <button
        type="button"
        className="k-grid-selection-clear k-press-flat"
        data-slot="grid-selection-clear"
        onClick={onClear}
      >
        {clearLabel}
      </button>
    </div>
  )
}
