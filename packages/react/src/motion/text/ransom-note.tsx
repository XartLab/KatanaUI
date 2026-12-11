// SPDX-License-Identifier: MIT
// 改自 SmoothUI ransom-note（https://github.com/educlopez/smoothui ，MIT，© 2024 Eduardo Calvo）
// 每个字像从报纸上剪下来的纸片：自己的字体、底色、倾斜与大小，由种子决定（同种子同文字同排布）；可以飞进来拼好，或一直轻轻抖。
// 纯装饰，与交易工作台关系不大，留着给空状态、品牌页用。我们把原件写死的纸色、字体、描边换成了 token（纸色用面板的几档底色，字体用 --font-*）。
// 动效经驱动层用 anime.js 5（#409 样板）：飞入是 snappy 令牌的弹簧曲线 + 错峰，抖动是 anime 的往返循环；时钟、减少动态效果、属性归属都由驱动层管。
import { useLayoutEffect, useMemo, useRef, type CSSProperties } from 'react'
import { cn } from '../../lib/cn.ts'
import { STAGGER_S } from '../../lib/motion.ts'
import { animeAnimate } from '../../lib/motion-driver/anime.ts'
import { cubicBezierEase } from '../../lib/motion-driver/curves.ts'
import { toAnime } from '../../lib/motion-driver/tokens.ts'
import { segmentGraphemes } from './split.ts'

export type RansomNoteAnimate = 'none' | 'assemble' | 'jitter'

export type RansomNoteProps = {
  /** How the scraps behave: fly in and assemble, wobble in place, or stay still. */
  animate?: RansomNoteAnimate
  /** Extra class names for the root element. */
  className?: string
  /** Font-family values to pick from for each character; defaults to the font tokens. */
  fonts?: readonly string[]
  /** How wild the per-character variation gets, from 0 (subtle) to 1 (chaotic). */
  intensity?: number
  /** Background colors for the paper scraps; defaults to the panel background tokens. */
  palette?: readonly string[]
  /** Maximum rotation of any scrap, in degrees. */
  rotation?: number
  /** Seed of the layout: the same seed and text always give the same scraps. */
  seed?: number
  /** Delay between one scrap's entrance or wobble and the next, in seconds. */
  stagger?: number
  /** The text to cut into scraps. */
  text: string
}

type Scrap = {
  backgroundColor?: string
  char: string
  entranceOffsetX: number
  entranceOffsetY: number
  entranceRotation: number
  fontFamily: string
  fontScale: number
  isWhitespace: boolean
  jitterDuration: number
  jitterRotation: number
  rotation: number
  skew: number
}

const UINT32 = 4_294_967_296
/** mulberry32：同一个种子永远同一串数，排布稳定，服务端渲染也安全。 */
export function createSeededRandom(seed: number): () => number {
  let state = seed
  return () => {
    state = (state + 0x6d_2b_79_f5) | 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / UINT32
  }
}

const DEFAULT_FONTS = [
  'var(--font-sans)',
  'var(--font-mono)',
  'var(--font-display)',
  'var(--font-sans-display)',
  'var(--font-lcd)',
]
const DEFAULT_PALETTE = ['var(--bg-200)', 'var(--bg-300)', 'var(--bg-400)']
// 以下数值来自 SmoothUI 原件。
const FONT_SCALE_BASE = 0.85
const FONT_SCALE_VARIANCE = 0.5
const ENTRANCE_OFFSET_BASE = 24
const ENTRANCE_OFFSET_VARIANCE = 60
const ENTRANCE_ROTATION_VARIANCE = 30
const SKEW_MAX = 6
const JITTER_ROTATION_BASE = 1.5
const JITTER_ROTATION_VARIANCE = 2.5
const JITTER_DURATION_MIN = 0.6
const JITTER_DURATION_VARIANCE = 0.6
// motion-ok: 装饰抖动循环（每张纸片随机周期、mirror 往返），循环的节奏是这个件的样子，不是位移进场，不换弹簧令牌
const JITTER_EASE = cubicBezierEase([0.645, 0.045, 0.355, 1])

const between = (rand: () => number, min: number, max: number) => min + rand() * (max - min)

/** 按种子算每一张纸片的字体、底色、倾斜、大小与进场的偏移（纯函数，给单测用）。 */
export function ransomScraps(
  text: string,
  seed: number,
  intensity: number,
  rotation: number,
  fonts: readonly string[],
  palette: readonly string[],
): Scrap[] {
  const rand = createSeededRandom(seed)
  const k = Math.min(Math.max(intensity, 0), 1)
  const fontStack = fonts.length > 0 ? fonts : DEFAULT_FONTS
  const colorStack = palette.length > 0 ? palette : DEFAULT_PALETTE
  return segmentGraphemes(text).map((char) => {
    const isWhitespace = /\s/.test(char)
    const fontFamily = fontStack[Math.floor(rand() * fontStack.length)]!
    const backgroundColor = isWhitespace ? undefined : colorStack[Math.floor(rand() * colorStack.length)]
    const fontScale = FONT_SCALE_BASE + rand() * FONT_SCALE_VARIANCE * k
    const rest = between(rand, -rotation, rotation) * k
    const spread = ENTRANCE_OFFSET_BASE + ENTRANCE_OFFSET_VARIANCE * k
    return {
      backgroundColor,
      char,
      entranceOffsetX: between(rand, -spread, spread),
      entranceOffsetY: between(rand, -spread, spread),
      entranceRotation: between(rand, -ENTRANCE_ROTATION_VARIANCE, ENTRANCE_ROTATION_VARIANCE) * k,
      fontFamily,
      fontScale,
      isWhitespace,
      jitterDuration: JITTER_DURATION_MIN + rand() * JITTER_DURATION_VARIANCE,
      jitterRotation: JITTER_ROTATION_BASE + rand() * JITTER_ROTATION_VARIANCE * k,
      rotation: rest,
      skew: between(rand, -SKEW_MAX, SKEW_MAX) * k,
    }
  })
}

/** Text cut into mismatched paper scraps that fly in or wobble: decoration for empty states and brand pages, not for data. */
export function RansomNote({
  animate = 'assemble',
  className,
  fonts = DEFAULT_FONTS,
  intensity = 0.6,
  palette = DEFAULT_PALETTE,
  rotation = 8,
  seed = 1,
  stagger = STAGGER_S,
  text,
}: RansomNoteProps) {
  const scraps = useMemo(
    () => ransomScraps(text, seed, intensity, rotation, fonts, palette),
    [text, seed, intensity, rotation, fonts, palette],
  )
  const refs = useRef<(HTMLSpanElement | null)[]>([])
  useLayoutEffect(() => {
    const elements = refs.current.slice(0, scraps.length).filter((el): el is HTMLSpanElement => el !== null)
    if (animate === 'none' || elements.length === 0) return
    const at = (i = 0) => scraps[i]!
    const driven =
      animate === 'assemble'
        ? animeAnimate(elements, {
            translateX: 0,
            translateY: 0,
            rotate: (_?: unknown, i?: number) => at(i).rotation,
            opacity: 1,
            ...toAnime('snappy'),
            delay: (_?: unknown, i = 0) => i * stagger * 1000,
          })
        : animeAnimate(elements, {
            rotate: (_?: unknown, i?: number) => [
              at(i).rotation - at(i).jitterRotation,
              at(i).rotation + at(i).jitterRotation,
            ],
            duration: (_?: unknown, i?: number) => at(i).jitterDuration * 1000,
            delay: (_?: unknown, i = 0) => i * stagger * 1000,
            ease: JITTER_EASE,
            loop: true,
            alternate: true,
          })
    return driven.stop
  }, [animate, scraps, stagger])
  return (
    <div className={cn('relative inline-block', className)} data-animate={animate} data-slot="ransom-note">
      <span className="sr-only">{text}</span>
      <div aria-hidden="true" className="flex flex-wrap items-baseline leading-none">
        {scraps.map((scrap, index) => (
          <span
            className={cn('inline-block whitespace-pre select-none', !scrap.isWhitespace && 'px-1 py-0.5')}
            key={index}
            ref={(el) => {
              refs.current[index] = el
            }}
            style={scrapStyle(scrap, animate === 'assemble')}
          >
            {scrap.char}
          </span>
        ))}
      </div>
    </div>
  )
}

/** 纸片的样子与起始姿态：飞入时从偏移处、透明开始，其余停在静止的倾斜上。transform 按 anime 读得懂的分量写，它从这里接着动。 */
function scrapStyle(scrap: Scrap, entering: boolean): CSSProperties {
  const pose = entering
    ? `translateX(${scrap.entranceOffsetX}px) translateY(${scrap.entranceOffsetY}px) rotate(${scrap.rotation + scrap.entranceRotation}deg)`
    : `rotate(${scrap.rotation}deg)`
  return {
    backgroundColor: scrap.backgroundColor,
    borderRadius: scrap.isWhitespace ? undefined : 'var(--radius-sm)',
    boxShadow: scrap.isWhitespace ? undefined : '0 0 0 1px var(--line-100)',
    color: scrap.isWhitespace ? undefined : 'var(--ink-100)',
    fontFamily: scrap.fontFamily,
    fontSize: `${scrap.fontScale}em`,
    opacity: entering ? 0 : 1,
    transform: `${pose} skewX(${scrap.skew}deg)`,
    transformOrigin: '50% 50%',
  }
}
