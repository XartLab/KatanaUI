// SPDX-License-Identifier: MIT
// 显示器图形件的入场（#488）：动画经驱动层的 anime 跟全局时钟。manual 时钟按帧步进到序列末尾，画面与 play="still" 一样；
// 减少动态效果时第一帧就是终态。比的是件根节点的 DOM（去掉驱动层写的 --k-instrument-* 行内变量）与画布像素。
import fc from 'fast-check'
import { useState, type ReactNode } from 'react'
import { afterEach, beforeEach, describe, expect, test } from 'vite-plus/test'
import { FRAME_MS, type MotionClock } from '../src/lib/motion-driver/clock.ts'
import { connectAllEngines } from '../src/lib/motion-driver/control.ts'
import {
  ChannelTraces,
  CrosshairField,
  DistortionContours,
  HexFill,
  MonitorLabel,
  MotionPreference,
  SectorDial,
  SegmentCounter,
  SyncBars,
  TickRuler,
  TitleCard,
  type InstrumentPlay,
} from '../src/index.ts'
import { mount } from './render.tsx'

let clock: MotionClock
beforeEach(() => {
  clock = connectAllEngines()
  clock.manual()
})
afterEach(() => {
  clock.auto()
})

const settle = (ms = 120) => new Promise((resolve) => setTimeout(resolve, ms))

/** 件的画面：根节点 HTML（去掉驱动层的行内变量）加画布像素。 */
const picture = (frame: HTMLElement) => {
  const root = frame.querySelector('[data-slot]:not([data-slot="motion-preference"])') as HTMLElement
  const html = root.outerHTML
    .replaceAll(/--k-instrument-(frame|tick):[^;"]*;?\s*/g, '')
    .replaceAll(/;\s+"/g, ';"')
    .replaceAll(/ style=""/g, '')
  const canvases = [...root.querySelectorAll('canvas')].map((canvas) => canvas.toDataURL())
  return { html, canvases }
}

const box = (node: ReactNode) => <div style={{ width: 560, ['--k-monitor-height' as string]: '240px' }}>{node}</div>

/** 走完的时长：序列最长的件（十字场 double 3 × 3 时约 3 × 12 帧）也在 8 秒内。 */
const RUN_MS = 8000

const CASES: Record<string, (play: InstrumentPlay) => ReactNode> = {
  'tick-ruler': (play) => <TickRuler play={play} />,
  'crosshair-field': (play) => <CrosshairField play={play} />,
  'crosshair-grid': (play) => <CrosshairField play={play} variant="grid" />,
  'monitor-label': (play) => (
    <MonitorLabel caption="Elapsed" kind="counter" play={play}>
      118,406.20
    </MonitorLabel>
  ),
  'channel-traces': (play) => <ChannelTraces play={play} seed={3} />,
  'distortion-contours': (play) => <DistortionContours play={play} seed={4} />,
  'sync-bars': (play) => <SyncBars play={play} />,
  'sector-dial': (play) => <SectorDial play={play} />,
  'hex-fill': (play) => <HexFill play={play} />,
  'title-card': (play) => <TitleCard kicker="第七話" play={play} title={'静かな、\n雨の日'} caption="Episode 7" />,
}

const stillPicture = async (node: ReactNode) => {
  const frame = await mount(box(node))
  await settle()
  return picture(frame)
}

/** 按帧步进到序列末尾 = still 的画面；第 0 帧不能已经画完。 */
async function stepsToEnd(name: string) {
  const render = CASES[name]!
  const still = await stillPicture(render('still'))
  const frame = await mount(box(render('enter')))
  await settle()
  const first = picture(frame)
  expect(
    first.html === still.html && first.canvases.join() === still.canvases.join(),
    '第 0 帧就画完了：没有入场',
  ).toBe(false)
  for (let t = 0; t < RUN_MS; t += FRAME_MS * 4) clock.step(FRAME_MS * 4)
  await settle()
  const end = picture(frame)
  let at = 0
  while (at < end.html.length && end.html[at] === still.html[at]) at += 1
  expect(
    end.html,
    `第 ${at} 个字符起不同：${end.html.slice(at - 60, at + 60)} ‖ ${still.html.slice(at - 60, at + 60)}`,
  ).toBe(still.html)
  expect(end.canvases).toEqual(still.canvases)
}

/** 减少动态效果：第一帧就是终态。 */
async function reducedAtOnce(name: string) {
  const render = CASES[name]!
  const still = await stillPicture(render('still'))
  const frame = await mount(<MotionPreference value="reduce">{box(render('loop'))}</MotionPreference>)
  await settle()
  const reduced = picture(frame)
  expect(reduced.html).toBe(still.html)
  expect(reduced.canvases).toEqual(still.canvases)
}

describe('按帧步进到序列末尾 = still 的画面', () => {
  test('tick-ruler', () => stepsToEnd('tick-ruler'))
  test('crosshair-field', () => stepsToEnd('crosshair-field'))
  test('crosshair-grid', () => stepsToEnd('crosshair-grid'))
  test('monitor-label', () => stepsToEnd('monitor-label'))
  test('channel-traces', () => stepsToEnd('channel-traces'))
  test('distortion-contours', () => stepsToEnd('distortion-contours'))
  test('sync-bars', () => stepsToEnd('sync-bars'))
  test('sector-dial', () => stepsToEnd('sector-dial'))
  test('hex-fill', () => stepsToEnd('hex-fill'))
  test('title-card', () => stepsToEnd('title-card'))
})

describe('减少动态效果：第一帧就是终态', () => {
  test('tick-ruler', () => reducedAtOnce('tick-ruler'))
  test('crosshair-field', () => reducedAtOnce('crosshair-field'))
  test('crosshair-grid', () => reducedAtOnce('crosshair-grid'))
  test('monitor-label', () => reducedAtOnce('monitor-label'))
  test('channel-traces', () => reducedAtOnce('channel-traces'))
  test('distortion-contours', () => reducedAtOnce('distortion-contours'))
  test('sync-bars', () => reducedAtOnce('sync-bars'))
  test('sector-dial', () => reducedAtOnce('sector-dial'))
  test('hex-fill', () => reducedAtOnce('hex-fill'))
  test('title-card', () => reducedAtOnce('title-card'))
})

test('性质：任意列数与块数的同步条、任意半径的蜂窝，步进到末尾都等于 still', async () => {
  await fc.assert(
    fc.asyncProperty(
      fc.array(fc.integer({ min: 0, max: 12 }), { minLength: 1, maxLength: 4 }),
      fc.integer({ min: 0, max: 5 }),
      fc.integer({ min: 8, max: 30 }),
      async (columns, tags, radius) => {
        for (const render of [
          (play: InstrumentPlay) => <SyncBars columns={columns} play={play} tags={tags} />,
          (play: InstrumentPlay) => <HexFill play={play} radius={radius} />,
        ]) {
          const still = await stillPicture(render('still'))
          const frame = await mount(box(render('enter')))
          await settle(60)
          for (let t = 0; t < RUN_MS; t += FRAME_MS * 8) clock.step(FRAME_MS * 8)
          await settle(60)
          expect(picture(frame).html).toBe(still.html)
        }
      },
    ),
    { numRuns: 6 },
  )
})

function Flip() {
  const [value, setValue] = useState(8)
  return (
    <>
      <SegmentCounter transition="sequential" value={value} />
      <button onClick={() => setValue(1)} type="button">
        go
      </button>
    </>
  )
}

test('SegmentCounter sequential 经驱动层：差异段排步，时钟走完后亮灭对、行内样式撤掉', async () => {
  const frame = await mount(<Flip />)
  frame.querySelector('button')!.click()
  await settle(30)
  expect(frame.querySelectorAll('path[data-step]').length).toBe(5)
  clock.step(2000)
  await settle(30)
  const segs = [...frame.querySelectorAll<SVGPathElement>('.k-seg')]
  expect(segs.every((seg) => !seg.style.opacity)).toBe(true)
  expect(segs.filter((seg) => seg.hasAttribute('data-lit')).map((seg) => seg.dataset.segment)).toEqual(['b', 'c'])
})
