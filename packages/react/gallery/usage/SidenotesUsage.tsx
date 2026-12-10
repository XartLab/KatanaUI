// SPDX-License-Identifier: MIT
import { Sidenotes } from '../../src/blocks/sidenotes/sidenotes.tsx'

export function SidenotesUsage() {
  return (
    <div style={{ width: 320 }}>
      <Sidenotes
        label="旁注"
        title="旁注 · 最近三条"
        labels={{ levels: { neutral: '记录', ok: '正常', warn: '警告', danger: '异常' }, empty: '还没有旁注' }}
        notes={[
          {
            id: 'sn-usage-1',
            mark: '1',
            time: '14:26:58',
            level: 'danger',
            text: '跨市套利-γ 单笔超限额，拒单，已暂停',
          },
          {
            id: 'sn-usage-2',
            mark: '2',
            time: '14:26:40',
            level: 'warn',
            text: '行情源 L2-B 延迟 1.8 s，接近阈值 2 s',
          },
          { id: 'sn-usage-3', mark: '3', time: '14:21:40', text: '打板-α 成交 东方财富 3 200 股 @ 23.41' },
        ]}
      />
    </div>
  )
}
