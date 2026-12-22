// SPDX-License-Identifier: MIT
import type { CSSProperties, ReactNode } from 'react'
import { Button, RuleTip, Tag, TierMark } from '../../src/index.ts'
import { Cell } from './parts.tsx'

// #537 分档信号条与规则提示卡的演示（搬自 KATANAview #2995 的竞价评分）。档名、档位色、规则与口径都是演示用的，不是真实的评分规则。
// 档位色照应用里的做法：一个色相（这里是 info 蓝）跟三级墨色按 100% / 68% / 38% 混色，最低一档不混（用中性色），不用涨跌色。

/** 示例的一行：说明写在件上方一行、左对齐（放左侧 84px 的小标列会折成两行、跟件顶边对不齐），件在下面横排换行。 */
function Stacked({ name, children }: { name: string; children: ReactNode }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 6, width: '100%' }}>
      <span className="gal-cap" style={{ width: 'auto' }}>
        {name}
      </span>
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 12, width: '100%' }}>{children}</div>
    </div>
  )
}

const TIER_COLOR = (mix: number) =>
  `color-mix(in srgb, var(--k-status-info-foreground) ${mix}%, var(--k-content-tertiary-foreground))`

const TIERS: readonly { name: string; level: number | null; color: string }[] = [
  { name: '强信号', level: 4, color: TIER_COLOR(100) },
  { name: '较强', level: 3, color: TIER_COLOR(68) },
  { name: '一般关注', level: 2, color: TIER_COLOR(38) },
  { name: '偏弱', level: 1, color: 'var(--k-content-secondary-foreground)' },
  { name: '数据不足', level: null, color: 'var(--k-content-secondary-foreground)' },
]

const tierRow: CSSProperties = { display: 'inline-flex', alignItems: 'center', gap: 6 }

/** 0–4 档与不分档：格数说次序，颜色只是重复一遍。 */
export function TierMarkLevelsDemo() {
  return (
    <>
      <Stacked name="五档与不分档（默认 currentColor）">
        {[4, 3, 2, 1, 0, null].map((level) => (
          <span key={level ?? 'none'} style={tierRow} data-testid={`tier-mark-${level ?? 'none'}`}>
            <TierMark level={level} />
            <span style={{ color: 'var(--k-content-secondary-foreground)' }}>{level ?? 'null'}</span>
          </span>
        ))}
      </Stacked>
      <Stacked name="按档给色，旁边写档名">
        {TIERS.map((tier) => (
          <span key={tier.name} style={{ ...tierRow, color: tier.color }}>
            <TierMark level={tier.level} color={tier.color} />
            <span style={{ color: 'var(--k-content-body-foreground)' }}>{tier.name}</span>
          </span>
        ))}
      </Stacked>
      <Stacked name="单独出现：给 label">
        <TierMark level={3} color={TIER_COLOR(68)} label="较强（第 2 档，共 4 档）" />
      </Stacked>
    </>
  )
}

/** 最坏情况：极多档位、越界的数、超长档名、窄格、跟大字号并排。 */
export function TierMarkWorstDemo() {
  return (
    <Stacked name="最坏情况">
      <Cell name="12 档、亮 7 格">
        <TierMark level={7} steps={12} color={TIER_COLOR(100)} />
      </Cell>
      <Cell name="1 档">
        <TierMark level={1} steps={1} color={TIER_COLOR(100)} />
      </Cell>
      <Cell name="越界 9 → 满格">
        <TierMark level={9} />
      </Cell>
      <Cell name="负数 → 0 格">
        <TierMark level={-3} />
      </Cell>
      <Cell name="NaN → 不分档">
        <TierMark level={Number.NaN} />
      </Cell>
      <Cell name="超长档名、窄格 120px">
        <span
          data-testid="tier-mark-narrow"
          style={{ ...tierRow, width: 120, color: 'var(--k-content-body-foreground)', minWidth: 0 }}
        >
          <TierMark level={null} />
          <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            *ST 退市整理期 · 停牌缺值 · 数据不足
          </span>
        </span>
      </Cell>
      <Cell name="跟 16px 字并排">
        <span style={{ ...tierRow, font: 'var(--text-title) var(--font-sans)' }}>
          <TierMark level={2} color={TIER_COLOR(38)} />
          一般关注
        </span>
      </Cell>
    </Stacked>
  )
}

export function TierMarkDemo() {
  return (
    <>
      <TierMarkLevelsDemo />
      <TierMarkWorstDemo />
    </>
  )
}

const BASIS = '规则评分 · 未历史校准'
const LONG_EXPRESSION =
  "open / prev_close >= 1.02 && open / prev_close <= 1.07 && auction_amount / avg_amount_5d >= 0.08 && auction_volume_ratio >= 3 && !name.startsWith('*ST') && !name.startsWith('ST') && float_mv_yi between 20 and 300 && limit_up_count_20d >= 1"

/** 短原文、超长原文、只有名字与原文、放在 Tag 与按钮上。 */
export function RuleTipDemo() {
  return (
    <>
      <Stacked name="放在 Tag 上（Tab 可到）">
        <RuleTip
          name="高开放量"
          expression="open / prev_close > 1.02"
          note="出自竞价选股预设「强势高开」"
          basis={BASIS}
        >
          <Tag tabIndex={0} data-testid="rule-tip-short">
            高开放量
          </Tag>
        </RuleTip>
        <RuleTip
          name="竞价换手异常"
          expression={LONG_EXPRESSION}
          note="长表达式在任意处折行，卡最宽 360px"
          basis={BASIS}
        >
          <Tag tabIndex={0} tone="warn" data-testid="rule-tip-long">
            换手异常
          </Tag>
        </RuleTip>
        <RuleTip name="只有名字与原文" expression="turnover_rate > 0.05">
          <Tag tabIndex={0} data-testid="rule-tip-bare">
            换手
          </Tag>
        </RuleTip>
      </Stacked>
      <Stacked name="放在按钮上">
        <RuleTip
          name="涨停回封"
          expression="limit_up_reseal_count >= 1"
          note="复盘里点按钮套用这条规则"
          basis={BASIS}
          side="top"
        >
          <Button size="sm">套用规则</Button>
        </RuleTip>
      </Stacked>
      <RuleTipWorstDemo />
    </>
  )
}

/** 最坏情况：超长中文规则名、*ST 前缀、空原文、靠右边沿（自动换边）。 */
export function RuleTipWorstDemo() {
  return (
    <Stacked name="最坏情况">
      <RuleTip
        name="*ST 风险警示与退市整理板块里竞价封单额占流通市值比例异常放大的个股观察规则"
        expression="name ~ '^\*?ST' && seal_amount / float_mv > 0.003"
        note="出处是一段很长的说明：这条规则只在退市整理期的前五个交易日有效，之后自动停用，停牌缺值的那天不计分。"
        basis={BASIS}
      >
        <Tag tabIndex={0} tone="danger" data-testid="rule-tip-worst">
          *ST 封单
        </Tag>
      </RuleTip>
      <RuleTip name="空原文" expression="">
        <Tag tabIndex={0} data-testid="rule-tip-empty">
          空
        </Tag>
      </RuleTip>
      <span style={{ marginInlineStart: 'auto' }}>
        <RuleTip name="靠右边沿" expression="close > ma(close, 20)" note="右边放不下时卡往左移" side="right">
          <Tag tabIndex={0} data-testid="rule-tip-edge">
            右沿
          </Tag>
        </RuleTip>
      </span>
    </Stacked>
  )
}
