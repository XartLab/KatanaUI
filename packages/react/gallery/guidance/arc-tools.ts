// SPDX-License-Identifier: MIT
// #545 从 Arc 搬来的三件的「怎么用 / 无障碍」。
import type { GuidanceMap } from './types'

const arcTools: GuidanceMap = {
  'status-dot': {
    aliases: ['Status dot', 'Presence indicator', 'Status indicator', '状态点', '连接状态'],
    use: [
      '行情与交易连接：online 已连接、degraded 延迟、offline 断开。',
      '策略运行：online 运行中、away 已暂停、busy 出错、offline 已停止。',
      '状态会变的地方把可能出现的字都传进 reserve，换字时旁边不挪。',
    ],
    avoid: ['一次操作的结果用 StatusIcon 或 Toast。', '数据新不新鲜用 FreshnessBadge。'],
    a11y: [
      '记号 aria-hidden，读屏读 label；形状随状态变，色弱也分得清。',
      '只给一个要紧的状态传 role="status"，列表里每行都播报会吵。',
    ],
  },
  'copy-button': {
    aliases: ['Copy button', 'Copy to clipboard', 'Clipboard button', '复制按钮'],
    use: ['证券代码、订单号、接口密钥前缀、直链。', '表格行里用 variant="icon"，不占宽。'],
    avoid: ['整段代码用 CodeBlock，它自带复制钮。'],
    a11y: [
      '读屏名一直是 labels.copy，不随状态变；结果在 role=status 里播报。',
      '成功与失败的图标形状不同，不单靠颜色。',
    ],
  },
  'user-menu': {
    aliases: ['User menu', 'Account menu', 'Profile menu', '用户菜单', '账户菜单'],
    use: ['顶栏最右边。', '主题与在线状态这类两三个选项的设置放进 switches，不用再开一层。'],
    avoid: ['一般的操作菜单用 DropdownMenu。', '切换交易账户用 Select 或 Combobox。'],
    a11y: [
      'labels.trigger 要带上名字与在线状态，头像上的点不单独读。',
      '每组开关是 role=group，选项是 menuitemradio，名字取 option.label。',
      '退出中那一行带 aria-busy。',
    ],
  },
}

export default arcTools
