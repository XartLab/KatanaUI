// SPDX-License-Identifier: MIT
// 外观（look）：把点形、点边占点距的比例、熄灭点、辉光、颜色、底板、扫描线、闪烁打包成一种显示器风格，一行 look="vfd" 换掉。
// 显式传的属性盖掉外观里的同名项（比如 look="led-red" tone="ok" 就是绿色的 LED）。
// 颜色都写成 var(--k-dot-*, 兜底色)：主题想调就定义这些变量，不定义就用兜底色（实物显示器的颜色，不跟 Graphite / Console 走）。
import type { DotShape } from './model.ts'

export type DotLookSpec = {
  /** 文档站与 Playground 显示的名字。 */
  title: string
  /** 一句话：像什么、用在哪。 */
  note: string
  shape: DotShape
  /** 点边占点距的比例（1 就是没有缝）。 */
  fill: number
  ghost: number
  glow: number
  render?: 'alpha' | 'size'
  /** 点的颜色；不写就跟组件的 tone / color 走。 */
  color?: string
  palette?: readonly string[]
  /** 底板：背景、内边距、圆角、描边与内阴影。 */
  plate?: { background: string; padding: number; radius: number; border?: string; shadow?: string }
  /** 扫描线 0 到 1：每三条设备像素压暗一条（CRT）。 */
  scanlines?: number
  /** 闪烁 0 到 1：每格亮度随机抖动（辉光管、霓虹）。 */
  flicker?: number
  /** 亮点芯偏白 0 到 1：发光的屏才有（LED、VFD、辉光管、CRT、霓虹、记分牌）。 */
  core?: number
}

const plate = (background: string, extra: Partial<NonNullable<DotLookSpec['plate']>> = {}) => ({
  background,
  padding: 8,
  radius: 6,
  border: '1px solid rgb(255 255 255 / 0.06)',
  shadow: 'inset 0 1px 6px rgb(0 0 0 / 0.6)',
  ...extra,
})

export const DOT_LOOKS = {
  signature: {
    title: '点阵签名',
    note: 'KatanaUI 默认：4px 方点、6px 点距，跟主题走。工作台里一律用它。',
    shape: 'square',
    fill: 4 / 6,
    ghost: 0.12,
    glow: 0,
  },
  'led-red': {
    title: 'LED 红',
    note: '圆点红光 LED，黑底板：报警、录制中。',
    shape: 'round',
    fill: 0.78,
    ghost: 0.14,
    glow: 0.7,
    core: 0.6,
    color: 'var(--k-dot-led-red, #ff3b30)',
    plate: plate('var(--k-dot-plate-dark, #0b0b0b)'),
  },
  'led-amber': {
    title: 'LED 琥珀',
    note: '琥珀色 LED 点阵屏：站牌、车站发车板。',
    shape: 'round',
    fill: 0.78,
    ghost: 0.14,
    glow: 0.7,
    core: 0.6,
    color: 'var(--k-dot-led-amber, #ffb000)',
    plate: plate('var(--k-dot-plate-dark, #0b0b0b)'),
  },
  'led-green': {
    title: 'LED 绿',
    note: '绿光 LED：在线、运行中的状态屏。',
    shape: 'round',
    fill: 0.78,
    ghost: 0.14,
    glow: 0.7,
    core: 0.6,
    color: 'var(--k-dot-led-green, #39ff6a)',
    plate: plate('var(--k-dot-plate-dark, #0b0b0b)'),
  },
  vfd: {
    title: 'VFD 荧光屏',
    note: '真空荧光显示：青绿方点、强辉光，老收银机与音响面板的读数。',
    shape: 'square',
    fill: 0.7,
    ghost: 0.07,
    glow: 0.9,
    core: 0.5,
    color: 'var(--k-dot-vfd, #46f2d2)',
    plate: plate('var(--k-dot-plate-vfd, #031010)'),
  },
  nixie: {
    title: '辉光管',
    note: '暖橙圆点、很强的辉光、轻微闪烁：时钟、倒计时。',
    shape: 'round',
    fill: 0.84,
    ghost: 0.06,
    glow: 1,
    core: 0.7,
    color: 'var(--k-dot-nixie, #ff7a1a)',
    flicker: 0.08,
    plate: plate('var(--k-dot-plate-nixie, #120804)'),
  },
  lcd: {
    title: 'LCD 液晶',
    note: '灰绿底板上的深色方点，没有光：计算器、老手机的读数。',
    shape: 'square',
    fill: 0.86,
    ghost: 0.1,
    glow: 0,
    color: 'var(--k-dot-lcd-ink, #1d2b1f)',
    plate: plate('var(--k-dot-plate-lcd, #9aa98a)', {
      border: '1px solid rgb(0 0 0 / 0.25)',
      shadow: 'inset 0 2px 4px rgb(0 0 0 / 0.25)',
      radius: 4,
    }),
  },
  'e-ink': {
    title: '墨水屏',
    note: '纸色底板、近黑方点、没有光：晨报、静态读数。',
    shape: 'square',
    fill: 0.8,
    ghost: 0.06,
    glow: 0,
    color: 'var(--k-dot-eink-ink, #1b1b1b)',
    plate: plate('var(--k-dot-plate-eink, #e9e6df)', {
      border: '1px solid rgb(0 0 0 / 0.1)',
      shadow: 'none',
      radius: 3,
    }),
  },
  crt: {
    title: 'CRT 磷光',
    note: '绿磷光、扫描线、一点闪：终端、监控墙。',
    shape: 'square',
    fill: 0.92,
    ghost: 0.1,
    glow: 0.8,
    core: 0.4,
    color: 'var(--k-dot-crt, #39ff88)',
    scanlines: 0.45,
    flicker: 0.03,
    plate: plate('var(--k-dot-plate-crt, #020703)', { radius: 10 }),
  },
  neon: {
    title: '霓虹',
    note: '紫—品红—青三色按亮度取、强辉光、轻闪：海报、待机页。',
    shape: 'round',
    fill: 0.7,
    ghost: 0.05,
    glow: 1,
    core: 0.5,
    palette: ['var(--k-dot-neon-1, #7b2cff)', 'var(--k-dot-neon-2, #ff2bd6)', 'var(--k-dot-neon-3, #29e7ff)'],
    flicker: 0.04,
    plate: plate('var(--k-dot-plate-neon, #07040c)'),
  },
  stadium: {
    title: '记分牌',
    note: '大灯泡圆点、暖黄、黑框：比分、排行榜。',
    shape: 'round',
    fill: 0.82,
    ghost: 0.1,
    glow: 0.8,
    core: 0.7,
    color: 'var(--k-dot-bulb, #ffd84a)',
    plate: plate('var(--k-dot-plate-dark, #0b0b0b)', { border: '2px solid #2a2a2a', radius: 2, padding: 10 }),
  },
  blueprint: {
    title: '蓝图',
    note: '蓝底白叉，像工程图纸：文档、说明里的示意。',
    shape: 'cross',
    fill: 0.7,
    ghost: 0.15,
    glow: 0,
    color: 'var(--k-dot-blueprint-ink, #d6e9ff)',
    plate: plate('var(--k-dot-plate-blueprint, #0d3a73)', {
      border: '1px solid rgb(255 255 255 / 0.2)',
      shadow: 'none',
      radius: 4,
    }),
  },
  halftone: {
    title: '网点',
    note: '亮度变成圆点大小，像报纸印刷：跟主题走，图片转点阵最合适。',
    shape: 'round',
    fill: 1,
    ghost: 0,
    glow: 0,
    render: 'size',
  },
  mosaic: {
    title: '马赛克',
    note: '方点没有缝，像像素画：跟主题走，大块的读数、图标。',
    shape: 'square',
    fill: 1,
    ghost: 0.06,
    glow: 0,
  },
  braille: {
    title: '盲文点',
    note: '小圆点、宽点距，很轻：行内、按钮里的小指示。',
    shape: 'round',
    fill: 0.5,
    ghost: 0.2,
    glow: 0,
  },
} as const satisfies Record<string, DotLookSpec>

export type DotLookName = keyof typeof DOT_LOOKS
export const DOT_LOOK_NAMES = Object.keys(DOT_LOOKS) as DotLookName[]
