// SPDX-License-Identifier: MIT
// #387 拓展 fx 第二批（A）的文档页数据：合并时并进 registry.ts 的 PAGES（数学质感一节之后）。
import type { DocPage } from './registry.ts'

export const FX2A_PAGES: readonly DocPage[] = [
  {
    id: 'shockwave-ring',
    group: 'motion',
    cardHeight: 220,
    title: 'ShockwaveRing 冲击波环',
    summary:
      '点击处（或 trigger 变化时的 origin）放出一道或几道圆环：半径走 hover 曲线（先快后缓），单环时长读 --dur-settle；厚度 w = w0·√(r0/r)、强度 I = √(r0/r)，环面积 2πrw 乘强度恒为 π·w0²（能量守恒），最后 15% 整体淡出。多重环相邻错开 0.22、能量按 1/(i+1) 递减。可选折射：环经过时内容按 feDisplacementMap 扭动，位移 14px × 当前最强一环的强度。灵感：vibedesign.tips 冲击波光环。',
    exports: ['ShockwaveRing'],
    propParts: [{ part: 'ShockwaveRing' }],
    states: [
      '静止：不画环。',
      '播放（data-active）：环从半径 w0 的实心点长出，到 maxRadius（默认到最远角）时淡完。',
      '折射（refract）：只在有环时给内容挂滤镜，关掉时内容不经滤镜。',
      '减少动态效果或标签页隐藏：不放环，onWave 照常回调。',
    ],
    donts: [
      '不要拿它当点击的唯一反馈：减少动态效果时没有环，按钮自己的按下态要在。',
      '不要在会滚动的长列表每一行上挂：每道波都是一个 SVG 重绘循环。',
    ],
    composition: 'ShockwaveRing\n  div（内容层，折射时挂滤镜）\n  svg（aria-hidden，环）',
    keys: [],
  },
  {
    id: 'depth-ring',
    group: 'motion',
    cardHeight: 260,
    title: 'DepthRing 景深环形卡片',
    summary:
      'N 张子卡绕 y 轴等角分布（第 i 张在 2π(i − pos)/N），环半径让相邻卡中心弦长等于卡宽 + gap；拖拽、滚轮、方向键转动，松手吸附到最近一张（snappy 令牌曲线）。景深 depth = (R − z)/2R：模糊 ∝ depth（正后方 6px），暗度 ∝ depth（正后方 0.6）。facing="ring" 卡随环转，"camera" 卡总朝向观者。灵感：vibedesign.tips 景深环形卡片。',
    exports: ['DepthRing'],
    propParts: [
      {
        part: 'DepthRing',
        note: '整体是 role=region、aria-roledescription=carousel；只有正前方那张可聚焦，其余 inert 且 aria-hidden。',
      },
    ],
    states: [
      '静止：正前方一张清晰，越往后越糊越暗。',
      '拖拽：转位跟手（每张卡宽 + gap 的像素转一张），超过 4px 才算拖；松手吸附最近一张。',
      '滚轮：横纵都转，停下 140ms 后吸附。',
      '点侧面的卡：转到那一张（最短路线，不超过半圈）。',
      '减少动态效果：吸附直接到位，拖拽仍跟手。',
    ],
    donts: ['卡里不要放需要连续操作的控件：只有正前方那张能交互。', '不要超过 12 张：后面的卡挤在一起，糊成一片。'],
    composition: 'DepthRing（region）\n  div（舞台，透视）\n    div（转轴）\n      div（卡 × N，role=group）',
    keys: [
      ['← / →', '转到上一张 / 下一张'],
      ['Home / End', '转到第一张 / 最后一张'],
    ],
  },
  {
    id: 'fluid-gradient',
    group: 'motion',
    cardHeight: 240,
    title: 'FluidGradient 流体渐变',
    summary:
      '种子梯度噪声做两层域扭曲（f(p + k·q(p + k·r(p)))），时间只平移采样坐标，所以同种子同时刻永远同一帧。颜色只取 2–4 个语义 token（预设 graphite（默认，只用灰）/ ember（加一点强调色），或自传 --token 名；状态色有含义，不拿来当装饰），分段 smoothstep 插值，输出永远在调色点之间。canvas2d 每 6px 一个采样、浏览器放大，30 帧封顶；屏外与标签页隐藏时停。灵感：vibedesign.tips 流体渐变。',
    exports: ['FluidGradient', 'FLUID_PRESETS'],
    propParts: [{ part: 'FluidGradient' }],
    states: [
      '运行：场时间每秒前进 0.12 × speed。',
      '暂停（paused）或屏外：停在当前帧。',
      'still：画指定时刻的一帧，不动。',
      '减少动态效果：画 t = 0 的一帧。',
      '换主题：重新取 token 色。',
    ],
    donts: ['不要在上面直接放小字而不加底：亮暗交界处对比不够。', '不要用颜色表示数据：图案是种子生成的装饰。'],
    composition: 'FluidGradient\n  canvas（aria-hidden）\n  div（children）',
    keys: [],
  },
  {
    id: 'book-card',
    group: 'motion',
    cardHeight: 240,
    title: 'BookCard 书页卡',
    summary:
      '像书一样翻开的卡：封面绕书脊（左 / 右 / 上）转 θ，露出内页内容槽。θ 走 gentle 令牌曲线；书脊折痕 ∝ (1 − cos θ)/2（最深 0.55）单调变深，封面投在内页的影 ∝ (1 + cos θ)/2（最深 0.5）单调变浅，封面明暗按 1 − |cos θ|；过 90° 看到封面背面。悬停（精细指针）翻开，点按或回车切换；翻过 90° 后整本平移 −cos θ/2 个宽度，摊开的书仍居中（center 关掉）。灵感：vibedesign.tips 书一样翻开的卡片。',
    exports: ['BookCard'],
    propParts: [{ part: 'BookCard', note: '封面是 button（aria-expanded）；合上时内页 inert。' }],
    states: [
      '合上：θ = 0，内页被盖住且不可聚焦。',
      '翻开：θ = openAngle（默认 160°），内页可交互。',
      'still：定格在给定角度。',
      '减少动态效果：开合直接到位。',
    ],
    donts: ['内页不要放提交类操作：悬停翻开时指针一离开就合上。', '封面不要放可点的东西：整块封面是一个按钮。'],
    composition:
      'BookCard\n  div（内页，children）\n    div（投影）\n  div（书脊折痕）\n  button（封面）\n    span（正面，cover）\n    span（背面，back）',
    keys: [['Enter / Space', '在封面上切换开合']],
  },
  {
    id: 'target-lock',
    group: 'motion',
    cardHeight: 200,
    title: 'TargetLock 锁定框',
    summary:
      '包住任意元素：四角括号从外 18px 一格一格收拢（6 帧，落在 3px 像素格上）贴合目标盒 → 像素化光柱从底升到顶（8 帧，顶沿有锯齿像素块）→ 锁定；之后约 12% 的帧有偶发像素块与一条细线划过。全是 12 帧/秒的离散帧，不做连续插值。默认悬停或键盘聚焦时锁定，active 受控。灵感：designeer.xyz 上 spoony 的作品。',
    exports: ['TargetLock'],
    propParts: [{ part: 'TargetLock' }],
    states: [
      '未锁定：只有被包住的元素。',
      '收拢（data-phase=bracket）：括号离目标盒的距离逐帧减小，第 6 帧起为 0。',
      '扫描（data-phase=beam）：第 j 帧亮 ceil(行数 × (j+1)/8) 行。',
      '锁定（data-phase=locked）：括号贴合，tag 出现；glitch 开着时偶发干扰。',
      '减少动态效果：直接画锁定帧，没有干扰。',
    ],
    donts: ['不要同时锁定好几个目标：括号与光柱抢注意力。', '不要把它当选中态：它是瞬间的强调，读屏不播报。'],
    composition: 'TargetLock\n  children\n  svg（aria-hidden，括号、光柱、干扰）\n  span（tag）',
    keys: [],
  },
]
