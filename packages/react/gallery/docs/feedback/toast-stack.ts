// SPDX-License-Identifier: MIT
import type { DocPage } from '../../registry.ts'

export default {
  order: 540,
  id: 'toast-stack',
  group: 'feedback',
  cardHeight: 380,
  title: 'ToastStack 叠放提示',
  summary:
    '可选的叠放层，套在 Toast 零件外面：多条时只露最新一条、后面的缩小上移变淡（最多 3 层），指针移进或 Tab 进去展开成列表，横向拖过约 40% 或甩出去就关，带动作钮的条点了原地变成结果态（如「已恢复」）。定时、暂停、最多条数由它管；条目表受控或不受控都行。旧的 Toast 零件不变。',
  exports: ['ToastStack'],
  propParts: [
    {
      part: 'ToastStack',
      note: 'items / onItemsChange 受控，defaultItems 加 ref 的 push、dismiss、clear 不受控（受控时 ref 也能用，结果经 onItemsChange 交回）。条目表从旧到新，最后一条在最前面。labels（region、close）必填，包里不带文案。duration、resultDuration、max 管计时与条数；expanded、paused 供外部强制；inline 不固定在窗口一角（文档与截图）。',
    },
  ],
  states: [
    '收拢：只露最新一条，后面每层缩小 5%、上移 8px、变淡（不透明度 0.8、0.55），第四层起淡掉；后面的条压成最前面那条的高度，露的只是边。',
    '展开：指针移进（触屏的 pointerenter 不算）或键盘 Tab 进来；触屏点一下叠层（不是点在钮上），点叠层外收回；条间距 8px，都是原大小；移出或焦点离开收回。条目清空时悬停与触屏展开状态一并复位。',
    '计时：每条自己的停留时间（默认 5 秒），展开、指针在上面、键盘焦点在条里、页面不可见（切走标签页）时暂停，走开后接着剩下的，不从头。',
    '焦点：关掉有焦点的一条，焦点去相邻一条的关闭钮；最后一条（或被 max 裁掉）就还给进叠层前的元素。看不见的层与退场中的条是 inert。',
    '滑动关：横向拖，拖过条宽 40%，或松手速度 ≥ 500px/s 且已拖开 24px，往那边滑出并关；不够弹回。拖的时候越远越透明。',
    '撤销就地变状态：action.result 给了，点钮后这一条原地换成结果（默认 ok 语气，停留 2.4 秒），不新增条目；没给 result，点了就关。',
    '补位：关掉一条，其余走 snappy 弹簧（位置、高度、缩放）补上。',
    '减少动态效果（MotionPreference 开到 reduce 或 system；默认 full，不跟系统）：不缩放、不滑、不接手势；收拢只留最前面一条，别的淡出；展开瞬间摆好，只淡入淡出。',
  ],
  donts: [
    '不要把要用户处理的事只放进带动作钮的提示里，它会自己消失；动作也要在界面别处有入口。',
    '不要在包里写死文案：region、close、动作钮的字、结果态的字都由调用方传。',
    '不要拿 ToastViewport 再包一层 ToastStack，它自己就渲染 ToastViewport。',
    '不要把条目表一半交给调用方、一半放 ref：给了 items 就都由调用方管。',
  ],
  composition:
    'ToastStack（渲染 ToastViewport）\n  li ×N\n    Toast\n      ToastContent\n        ToastIcon\n        ToastText\n          ToastTitle\n          ToastDescription\n        动作钮（有 action 时）\n        ToastClose',
  keys: [
    ['Tab', '进入叠层即展开；依次走到每条的动作钮与关闭钮'],
    ['Enter / Space', '点动作钮（原地变结果态）或关闭钮'],
    ['Esc', '关掉焦点所在的那一条，焦点移到相邻一条'],
  ],
  guidance: {
    aliases: ['Stacked toasts', 'Toast queue', 'Sonner', 'Snackbar stack', '叠加吐司', '叠放提示'],
    use: [
      '同一时间可能弹出好几条的地方（告警、撤销提示）：收拢时只露最新一条、后面缩小 5%、上移 8px、变淡，最多露 3 层，不把窗口角落占满。',
      '指针移进或 Tab 进去展开成列表（间距 8px），移出收回；展开时每条的计时暂停，走开后接着剩下的时间。',
      '横向拖过条宽的 40%，或松手速度 ≥ 500px/s 且已拖开 24px：往那边滑出并关，其余走弹簧补位；不够弹回。数值是看参照的帧估的（待定）。',
      '「撤销」这类动作钮：条目的 action 带 label 与 result，点了这一条原地换成结果态（默认 ok 语气、绿色色条，停留 2.4 秒），不另弹一条；没有 result 就是点了即关。',
      '条目表受控（items + onItemsChange）或不受控（ref.push）都行；超过 max（默认 5）最旧的先收。受控时调用方可以在 onItemsChange 里拒绝变更（items 不变就是拒绝），叠放层不会把被拒的变更悄悄带进后面的操作。',
      '触屏没有悬停：点一下收拢的叠层（点在钮上不算）展开，点叠层外收回；展开时同样暂停计时。',
      '交互借自 Jamie Merrill 的「Stacked toasts」「Dismissing toasts」（2026-11-24 逐帧看，只借交互）；样子是现有的 Toast 皮肤，不用他的白底配色。',
    ],
    avoid: [
      '要用户处理的事用 dialog 或 alert：提示会自己消失，动作钮只当界面别处已有动作的快捷方式。',
      '一次只会有一条、也不需要撤销的用单条 Toast（调用方自己管条目表）。',
    ],
    a11y: [
      '区域是 ToastViewport（role=region、aria-live=polite；warn / danger 的条自己带 role=alert），名字 labels.region 由调用方传；aria-relevant 是 "additions text"：结果态换内容只是文本节点的改动，只写 additions 读屏器不会读「已恢复」。不要靠换 key 重挂来触发朗读，那会丢焦点。',
      '展开不靠指针：Tab 进叠层（:focus-visible）就展开，能 Tab 到每条的动作钮与关闭钮；动作钮读屏名就是钮上的字，关闭钮是 labels.close。',
      '键盘焦点在条里时计时暂停；关掉有焦点的一条，焦点移到相邻一条的关闭钮，关掉最后一条（或被 max 裁掉）就还给进叠层前拿着焦点的元素（照 lib/opener-focus 的思路）；点动作钮后焦点落到同一条的关闭钮，不丢。Esc 关掉焦点所在的一条。',
      '减少动态效果（MotionPreference 开到 reduce 或 system；默认 full，不跟系统）：不缩放、不滑、不接拖动手势，收拢只留最前面一条，只有淡入淡出。',
      '看不见的层（第 4 层以后；减弱动效下收拢的后面几层）与正在退场的条用 inert，不用 aria-hidden：里面的钮 Tab 不到，也没有「焦点在 aria-hidden 里」。Tab 进叠层落到第一个能聚焦的层，叠层随即展开、inert 撤掉。',
      '页面不可见（切走标签页）时计时自动暂停，回来接着走，「撤销」的窗口不会在没人看见时过完。',
      '滑动关只是指针手势的快捷方式，键盘与读屏用户走关闭钮与 Esc，功能不缺。',
    ],
  },
} satisfies DocPage
