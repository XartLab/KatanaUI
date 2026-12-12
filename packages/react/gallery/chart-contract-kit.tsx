// SPDX-License-Identifier: MIT
// 文档站里给各图演示「图表契约」用的两个小架子（#289）：切三种状态的一排开关，与切外框高度看变矮三档的盒子。
// 只在文档站用，不进包。演示数据，不是行情。
import { useRef, useState, type ReactNode } from 'react'
import { ToggleGroup, ToggleGroupItem } from '../src'
import { useChartTier } from '../src/lib/chart/chart-kit/use-chart-tier.ts'

export type Phase = 'data' | 'loading' | 'empty' | 'error'

/** 某一个状态下传给图的 props（各图的 ChartStatusProps 同形）。 */
export type PhaseStatus = {
  loading: boolean
  loadingText: string
  emptyDescription: string
  error?: { title: string; description: string; detail: string; retryLabel: string; onRetry: () => void }
}

const Cap = ({ children }: { children: string }) => <span className="gal-cap">{children}</span>

/**
 * 一排「有数据 / 加载 / 空 / 出错」开关加图。render 拿到这一状态的 props 与「要不要给空数据」。
 * 加载时数据照给（图自己不画），所以切回「有数据」不闪。
 */
export function PhaseRow({
  render,
  emptyDescription = '换一个区间或放宽条件再看',
}: {
  render: (status: PhaseStatus, empty: boolean) => ReactNode
  emptyDescription?: string
}) {
  const [phase, setPhase] = useState<Phase>('data')
  const status: PhaseStatus = {
    loading: phase === 'loading',
    loadingText: '加载中',
    emptyDescription,
    error:
      phase === 'error'
        ? {
            title: '加载失败',
            description: '数据服务没有回应',
            detail: 'GET /api/research 502 Bad Gateway',
            retryLabel: '重试',
            onRetry: () => setPhase('data'),
          }
        : undefined,
  }
  return (
    <div className="gal-stack" style={{ width: '100%' }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
        <Cap>状态</Cap>
        <ToggleGroup
          size="sm"
          aria-label="图的状态"
          value={phase}
          onValueChange={(value) => value && setPhase(value as Phase)}
        >
          <ToggleGroupItem value="data">有数据</ToggleGroupItem>
          <ToggleGroupItem value="loading">加载</ToggleGroupItem>
          <ToggleGroupItem value="empty">空</ToggleGroupItem>
          <ToggleGroupItem value="error">出错</ToggleGroupItem>
        </ToggleGroup>
      </div>
      {render(status, phase === 'empty')}
    </div>
  )
}

/** 外框高度的几档：全画、没有图例与按钮、只剩数据。 */
export const TIER_HEIGHTS = [320, 140, 44] as const

/** 一个定高的盒子（可拖右下角改高），里面的图用 height="fill"；旁边写现在的档。 */
export function TierBox({
  children,
  width = 560,
  heights = TIER_HEIGHTS,
}: {
  children: ReactNode
  width?: number
  heights?: readonly number[]
}) {
  const [height, setHeight] = useState<number>(heights[0]!)
  const box = useRef<HTMLDivElement>(null)
  const tier = useChartTier(box)
  return (
    <div className="gal-stack" style={{ width: '100%' }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
        <Cap>外框高度</Cap>
        <ToggleGroup
          size="sm"
          aria-label="外框高度"
          value={String(height)}
          onValueChange={(value) => value && setHeight(Number(value))}
        >
          {heights.map((h) => (
            <ToggleGroupItem key={h} value={String(h)}>
              {h}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
        <span className="gal-note">当前档：{tier}</span>
      </div>
      <div
        ref={box}
        data-testid="tier-box"
        style={{
          display: 'flex',
          flexDirection: 'column',
          width,
          maxWidth: '100%',
          height,
          minHeight: 30,
          overflow: 'hidden',
          resize: 'vertical',
          border: '1px solid var(--k-separable-tertiary-borderColor)',
        }}
      >
        {children}
      </div>
    </div>
  )
}
