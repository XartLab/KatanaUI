// SPDX-License-Identifier: MIT
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vite-plus/test'
import { NotificationCenter } from './notification-center.tsx'

const LABELS = {
  filter: '筛选',
  all: '全部',
  unread: '未读',
  readAll: '全部已读',
  markRead: '标已读',
  markUnread: '标未读',
  empty: '暂无通知',
  caughtUp: '已全部处理',
}

describe('NotificationCenter 静态结构与未读点动效契约（改坏会红）', () => {
  const html = renderToStaticMarkup(
    <NotificationCenter
      groups={[
        {
          id: 'today',
          label: '今天',
          items: [
            { id: 'n1', title: 'BTC 突破 100000', time: '09:30', read: false, detail: '条件单触发' },
            { id: 'n2', title: 'ETH 成交回报', time: '09:10', read: true, detail: '已全部成交' },
          ],
        },
      ]}
      labels={LABELS}
      onReadChange={() => {}}
    />,
  )

  it('每条通知带 data-slot="notification-item" 与 data-read 状态', () => {
    expect(html.match(/data-slot="notification-item"/g)).toHaveLength(2)
    expect(html).toContain('data-read="false"')
    expect(html).toContain('data-read="true"')
  })

  it('未读圆点用 transform scale 与 opacity 受 --k-motion 门控过渡，不再使用突变 visibility:hidden', () => {
    expect(html.match(/data-slot="notification-unread-dot"/g)).toHaveLength(2)
    expect(html).toContain('opacity:1;transform:scale(1)')
    expect(html).toContain('opacity:0;transform:scale(0)')
    expect(html).toContain('calc(var(--dur-hover) * var(--k-motion)) var(--ease-hover)')
    expect(html).not.toContain('visibility:hidden')
  })
})
