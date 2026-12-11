// SPDX-License-Identifier: MIT
// #387 第二批 fx（B）的「怎么用 / 无障碍」；灵感出处写在 aliases 里。
import type { GuidanceMap } from './types'

const fx2b: GuidanceMap = {
  'message-bubble': {
    aliases: ['Chat bubble', 'iMessage bubble', 'vibedesign.tips 消息气泡'],
    use: [
      '对话、评论、AI 回复：对方 side=start，自己 side=end；同侧连续几条按 first / middle / last 排，只有最后一条带尾巴。',
      '组内传 index（0、1、2…）让弹出错峰；整段对话重播换 key。',
      '背后有图或纹理时用 glass，纯色底用 solid。',
    ],
    avoid: ['系统通知、状态提示不用气泡（用 Toast 或 Callout）。'],
    a11y: [
      '气泡是普通 div，读屏读里面的文字；谁说的要由外层（列表项的标签或可见的名字）交代。',
      '轮廓、描边都是 aria-hidden；弹出只动 scale 与 opacity，减少动态效果时不弹。',
    ],
  },
  'tactile-press': {
    aliases: ['Skeuomorphic button', 'Neumorphic button', 'Keycap', 'vibedesign.tips 拟物按钮'],
    use: [
      '想要实体按键手感的少数主角按钮：空状态的主动作、引导页、键盘示意。',
      '一屏用同一个 light；raised 给普通按钮，keycap 给像键盘的格子，soft 放在 surface-base 的底上。',
    ],
    avoid: ['工具条、表格里的小按钮不用：已有 k-press 的 2px 下沉就够。'],
    a11y: [
      '外壳不进焦点顺序，焦点与读屏名都在里面的元素上。',
      'Enter、空格按下时壳子同样下沉，键盘与指针手感一致；减少动态效果时只换影子不位移。',
    ],
  },
  'card-exit': {
    aliases: ['Dismiss animation', 'Delete card', 'List removal', 'vibedesign.tips 卡片删除'],
    use: [
      '通知、待办、附件这类卡片的删除与归档：shrink 是默认，slide 配左右滑删，collapse 给密集列表，shatter 给少数「销毁」类动作。',
      '列表只管从数组里拿掉那一项，离场与补位由件做；onExited 之后再做依赖布局的事（滚动定位）。',
    ],
    avoid: ['高频刷新的列表不用（用 LiveFlash）；要撤销的删除配 Toast 撤销。'],
    a11y: [
      '离场中的卡 inert：不能再点、不能聚焦；删掉的是当前焦点时，调用方把焦点移到下一张或列表本身。',
      '减少动态效果时直接摘掉，邻居一帧到位。',
    ],
  },
  'scroll-cards': {
    aliases: ['Scroll-driven animation', 'Sticky stack cards', 'Scrollytelling', 'vibedesign.tips 滚动卡片'],
    use: [
      '落地页、作品集、相册这类展示：一组 3–6 张卡随滚动依次登场。',
      'stack 讲先后，fan 展示一手牌，depth 做纵深浏览，carousel 用竖滚看一排横向的卡，parallax 做层次感。',
    ],
    avoid: ['要比较或细读的数据卡不用：卡在动，读不住。'],
    a11y: [
      '容器是 role=region、可聚焦，label 必填；方向键、翻页键能滚。',
      '减少动态效果时不做映射，卡按普通竖排，信息不丢。',
    ],
  },
  'dot-reveal': {
    aliases: ['AI image generation loading', 'Progressive image reveal', 'vibedesign.tips 点阵出图'],
    use: [
      '生成式结果（图、封面、头像）的等待与出图：请求中 status=waiting，拿到图换成 done。',
      '点距跟画框大小走：小缩略图 5–6，大图 8–14。',
    ],
    avoid: ['普通图片懒加载不用（用骨架或直接出图）；等待时长已知要显示进度时用进度条。'],
    a11y: [
      '根是 role=img，aria-label 是 alt；等待时 aria-busy=true。',
      '画布 aria-hidden；减少动态效果时等待不波动，完成直接出图。',
    ],
  },
  'pixel-grow': {
    aliases: ['Pixel art build-up', 'Pixel daisy', 'designeer.xyz Soumik pixel daisy'],
    use: [
      '空状态、引导、关于页的小图标或标志：图要小，一般 10–30 格见方。',
      '要看清顺序（教学、蓝图感）时开 showOrder 和 grid；音效只在用户点了之后开。',
    ],
    avoid: ['高频刷新的面（行情、表格）不用。', '格子的颜色只用 token；状态色有含义，不拿来当装饰。'],
    a11y: ['根是 role=img，aria-label 是 label；格子 aria-hidden。', '减少动态效果时直接出图，也不出声。'],
  },
  'icon-motion-card': {
    aliases: ['Icon card', 'Tool card', 'IconMCP card', 'designeer.xyz Dash IconMCP'],
    use: [
      '工具箱、模板、集成这类「从几项里挑一项」的卡片网格；单选时由外层管 selected。',
      '图标用描边风格（lucide 之类），1.5–2px 线宽绘入最清楚。',
    ],
    avoid: ['导航菜单项不用（用 SideNav）；只要一个图标按钮时用 Button size=icon。'],
    a11y: [
      '根是 button，aria-pressed 表示选中；读屏名是标题加说明，图标 aria-hidden。',
      '聚焦时和悬停一样重画；减少动态效果时不绘入。',
    ],
  },
}

export default fx2b
