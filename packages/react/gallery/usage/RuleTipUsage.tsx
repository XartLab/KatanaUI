// SPDX-License-Identifier: MIT
import { RuleTip, Tag } from '../../src/index'

export function RuleTipUsage() {
  return (
    <RuleTip
      name="Gap up on volume"
      expression="open / prev_close > 1.02 && auction_volume / avg_volume_5d > 0.08"
      note="From the auction screener preset"
      basis="Rule score · not backtested"
    >
      {/* The trigger keeps its own name and must be focusable. */}
      <Tag tabIndex={0}>Gap up</Tag>
    </RuleTip>
  )
}
