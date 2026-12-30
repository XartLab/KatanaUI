// SPDX-License-Identifier: MIT
import { useState } from 'react'
import { NotificationCenter } from '../../src/blocks'
const labels = {
  filter: '通知筛选',
  all: '全部',
  unread: '未读',
  readAll: '全部标为已读',
  markRead: '标为已读',
  markUnread: '标为未读',
  empty: '暂无通知',
  caughtUp: '已读完所有通知',
}
const groups = [
  {
    id: 'today',
    label: '今天',
    items: [
      { id: 'sync', title: '行情连接已恢复', time: '10:27', detail: '增量快照已补齐。中断期间的订阅已恢复。' },
      { id: 'report', title: '盘前研究报告已生成', time: '08:40', detail: '研究工作区中可查看分组表现和数据来源。' },
    ],
  },
  {
    id: 'yesterday',
    label: '昨天',
    items: [{ id: 'replay', title: '回放任务已完成', time: '16:09', detail: '回放记录已保存至当前工作区。' }],
  },
]
export function NotificationCenterUsage() {
  const [showCase, setShowCase] = useState(false)
  const [read, setRead] = useState(['replay'])
  return (
    <div style={{ width: '100%', maxWidth: 520 }}>
      <NotificationCenter
        labels={labels}
        groups={groups.map((group) => ({
          ...group,
          items: group.items.map((item) => ({ ...item, read: read.includes(item.id) })),
        }))}
        onReadChange={(ids, next) =>
          setRead((old) => (next ? [...new Set([...old, ...ids])] : old.filter((id) => !ids.includes(id))))
        }
      />
      <details onToggle={(e) => setShowCase(e.currentTarget.open)}>
        <summary>长通知与空收件箱</summary>
        {showCase && <NotificationCenterWorst />}
      </details>
    </div>
  )
}

export function NotificationCenterWorst() {
  const [read, setRead] = useState(false)
  return (
    <div className="gal-stack" style={{ width: '100%', maxWidth: 340 }}>
      <NotificationCenter labels={labels} groups={[]} onReadChange={() => {}} />
      <NotificationCenter
        labels={labels}
        groups={[
          {
            id: 'retry',
            label: '交易回报',
            items: [
              {
                id: 'late',
                title: '子单撤单结果尚未到达，请核对上海证券交易所的最新委托状态和剩余数量',
                time: '14:59:59',
                read,
                detail: '组合再平衡 / 账户 A / 605990.XSHG / rebalance-20261231-145959-000000000017',
              },
            ],
          },
        ]}
        onReadChange={(_, next) => setRead(next)}
      />
    </div>
  )
}
