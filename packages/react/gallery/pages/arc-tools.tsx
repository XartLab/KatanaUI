// SPDX-License-Identifier: MIT
// #545 从 Arc（MIT）搬来的三件与 DragRipple 抓手的演示。数据是写死的，不连任何账户。
import { useState } from 'react'
import {
  Button,
  CopyButton,
  CopyToast,
  DragRipple,
  STATUS_DOT_MARKS,
  StatusDot,
  UserMenu,
  useCopyFeedback,
  type CopyToastLabels,
  type DragRippleLabels,
  type StatusDotStatus,
} from '../../src/index'
import { CopyButtonUsage } from '../usage/CopyButtonUsage.tsx'
import { StatusDotUsage } from '../usage/StatusDotUsage.tsx'
import { UserMenuUsage } from '../usage/UserMenuUsage.tsx'
import { Row } from './parts.tsx'

const STATUSES = Object.keys(STATUS_DOT_MARKS) as StatusDotStatus[]
const LINK: readonly { status: StatusDotStatus; label: string }[] = [
  { status: 'online', label: '已连接' },
  { status: 'degraded', label: '延迟 820ms' },
  { status: 'offline', label: '断开，正在重连' },
]

export function StatusDotStates() {
  return (
    <div style={{ display: 'grid', gap: 10 }} data-gallery-status-dot>
      {(['sm', 'md', 'lg'] as const).map((size) => (
        <div key={size} style={{ display: 'flex', gap: 14 }}>
          {STATUSES.map((status) => (
            <StatusDot key={status} status={status} size={size} label={status} />
          ))}
        </div>
      ))}
      <div style={{ display: 'flex', gap: 14 }}>
        {STATUSES.map((status) => (
          <StatusDot key={status} variant="mark" status={status} label={status} />
        ))}
        <StatusDot status="online" mark={{ tone: 'info', shape: 'ring' }} label="盘前" />
      </div>
      <div style={{ width: 160 }}>
        <StatusDot status="busy" label="上海证券交易所 Level-2 逐笔委托行情源连接超时（第 128 次重试）" />
      </div>
    </div>
  )
}

export function StatusDotDemo() {
  const [at, setAt] = useState(0)
  const link = LINK[at]!
  return (
    <>
      <Row name="连接与策略">
        <StatusDotUsage />
      </Row>
      <Row name="换状态：形状原地变，后面的字不挪（reserve）">
        <StatusDot
          live={link.status === 'online'}
          status={link.status}
          label={link.label}
          reserve={LINK.map((item) => item.label)}
          role="status"
        />
        <span className="gal-note">上交所</span>
        <Button size="sm" onClick={() => setAt((at + 1) % LINK.length)}>
          下一个状态
        </Button>
      </Row>
      <Row name="尺寸、只画记号、自定义、超长字">
        <StatusDotStates />
      </Row>
    </>
  )
}

const COPY = { copy: '复制', copied: '已复制', failed: '复制失败' }
const TOAST: CopyToastLabels = {
  region: '复制结果',
  copiedImage: '已复制图片',
  copiedText: '已复制',
  downloaded: '已改为下载',
  failed: '复制失败',
  unsupported: '这个浏览器不能写剪贴板',
  denied: '剪贴板权限被拒',
  render: '没能把图拍下来',
  close: '关掉提示',
}

export function CopyButtonStates() {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }} data-gallery-copy-button>
      <CopyButton value="a" labels={COPY} />
      <CopyButton value="a" size="md" labels={COPY} />
      <CopyButton value="a" variant="ghost" labels={COPY} />
      <CopyButton value="a" variant="icon" labels={COPY} />
      <CopyButton value="a" disabled labels={COPY} />
      <CopyButton
        value="a"
        labels={{ copy: 'Copy order ID', copied: 'Copied to clipboard', failed: 'Clipboard permission denied' }}
      />
    </div>
  )
}

export function CopyButtonDemo() {
  const feedback = useCopyFeedback()
  return (
    <>
      <Row name="代码与订单号">
        <CopyButtonUsage />
      </Row>
      <Row name="样式、禁用、长短不一的三个词">
        <CopyButtonStates />
      </Row>
      <Row name="失败时另用 CopyToast 说原因">
        <CopyButton
          value="600519"
          labels={COPY}
          onResult={(result) => {
            if (result.status !== 'copied') void feedback.report(result)
          }}
        />
        <CopyToast
          toast={feedback.toast}
          labels={TOAST}
          onDismiss={feedback.dismiss}
          onPause={feedback.pause}
          onResume={feedback.resume}
        />
      </Row>
    </>
  )
}

export function UserMenuWorst() {
  return (
    <UserMenu
      variant="name"
      user={{
        name: 'Aleksandra Wiśniewska-Kowalczyk',
        detail: 'bartholomew.fitzgerald@northwind-industries-holdings.example.com',
        badge: '机构专业版（含 Level-2）',
      }}
      labels={{ trigger: 'Aleksandra Wiśniewska-Kowalczyk，账户菜单', menu: '账户' }}
      items={[{ id: 'a', label: '中国国际金融股份有限公司上海分公司资金账户', shortcut: '⌘⇧A', onSelect: () => {} }]}
      signOut={{ label: '退出登录', onSelect: () => {} }}
    />
  )
}

export function UserMenuDemo() {
  return (
    <>
      <Row name="头像加名字；退出时等 0.9 秒">
        <UserMenuUsage />
      </Row>
      <Row name="只有头像、只有退出">
        <UserMenu
          user={{ name: 'Jo' }}
          labels={{ trigger: 'Jo，账户菜单', menu: '账户' }}
          signOut={{ label: '退出登录', onSelect: () => {} }}
        />
      </Row>
      <Row name="最坏情况：超长名字、邮箱、标签与菜单项">
        <UserMenuWorst />
      </Row>
    </>
  )
}

const WATCHLIST = [
  { id: '600519', name: '贵州茅台' },
  { id: '300750', name: '宁德时代' },
  { id: '000004', name: '*ST国华网安科技股份有限公司（已停牌，等待重组结果公告）' },
  { id: 'BTC', name: 'BTC / USDT 永续' },
]
const HANDLE_LABELS: Partial<DragRippleLabels> = {
  instructions: '拖动，或按上下方向键挪一格，Home 与 End 挪到头尾。',
  handle: (item, p, n) => `挪动 ${item}，第 ${p} 位，共 ${n} 位`,
  lifted: (item, p, n) => `已拿起 ${item}，第 ${p} 位，共 ${n} 位`,
  moved: (item, p, n) => `${item} 挪到第 ${p} 位，共 ${n} 位`,
  dropped: (item, p, n) => `已放下 ${item}，第 ${p} 位，共 ${n} 位`,
  cancelled: (item, p, n) => `已取消，${item} 回到第 ${p} 位，共 ${n} 位`,
}

export function HandleListDemo() {
  const [items, setItems] = useState(WATCHLIST)
  return (
    <div style={{ width: 280 }} data-gallery-handle-list>
      <DragRipple
        gap={6}
        getKey={(item) => item.id}
        getLabel={(item) => item.name}
        label="自选顺序"
        labels={HANDLE_LABELS}
        onValueChange={setItems}
        renderItem={(item) => (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span
              title={item.name}
              style={{ flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
            >
              {item.name}
            </span>
            <CopyButton
              variant="icon"
              value={item.id}
              labels={{ copy: `复制 ${item.id}`, copied: '已复制', failed: '复制失败' }}
            />
          </div>
        )}
        value={items}
      />
    </div>
  )
}

export const ARC_TOOLS_DEMOS = {
  'status-dot': StatusDotDemo,
  'copy-button': CopyButtonDemo,
  'user-menu': UserMenuDemo,
} as const
