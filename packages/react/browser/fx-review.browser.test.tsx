// SPDX-License-Identifier: MIT
// 审核时间轴（#413）在拓展 fx 上能用（#417）：抽 PixelGrow（动效描述 · anime）与 FluidGradient（订时钟 tick）两件，
// 往前跳到某一刻、再往回跳（演示区重建后前进到目标），画出来的值都等于模型在那一刻的值。
import { afterEach, expect, test } from 'vite-plus/test'
import { openReview, ReviewRegion, type OpenedReview } from '../gallery/MotionReview.tsx'
import { sampleTrack } from '../src/lib/motion-driver/description.ts'
import { FluidGradient, FLUID_DRIFT_PER_SECOND } from '../src/motion/background/fluid-gradient.tsx'
import { PixelGrow, pixelGrowMotion } from '../src/motion/effect/pixel-grow.tsx'
import { mount } from './render.tsx'

let review: OpenedReview | undefined
afterEach(() => {
  review?.close()
  review = undefined
  document.documentElement.dataset.motion = 'system'
})

const nextFrame = () => new Promise((r) => requestAnimationFrame(r))
const flush = async () => {
  await new Promise((r) => setTimeout(r, 0))
  await new Promise((r) => requestAnimationFrame(() => setTimeout(r, 0)))
}
async function apply(r: OpenedReview) {
  r.session.frame(0)
  for (let i = 0; i < 300 && r.session.settling(); i++) {
    await nextFrame()
    r.session.frame(0)
  }
  expect(r.session.settling()).toBe(false)
  await flush()
}
const pixels = (c: HTMLCanvasElement) => c.getContext('2d')!.getImageData(0, 0, c.width, c.height).data
const maxDiff = (a: Uint8ClampedArray, b: Uint8ClampedArray) => {
  let m = 0
  for (let i = 0; i < a.length; i++) m = Math.max(m, Math.abs(a[i]! - b[i]!))
  return m
}

test('PixelGrow 与 FluidGradient 跟审核时间轴：跳到 200ms、再回跳到 96ms，每格不透明度与流体画面都等于模型在那一刻的值', async () => {
  document.documentElement.dataset.motion = 'full'
  const at = (ms: number) => (ms / 1000) * FLUID_DRIFT_PER_SECOND
  const frame = await mount(
    <>
      <ReviewRegion>
        <PixelGrow art={['aa', 'aa']} label="four" palette={{ a: 'red' }} />
        <div style={{ width: 120, height: 80 }}>
          <FluidGradient seed={4} />
        </div>
      </ReviewRegion>
      <div data-ref="200" style={{ width: 120, height: 80 }}>
        <FluidGradient seed={4} still={{ time: at(200) }} />
      </div>
      <div data-ref="96" style={{ width: 120, height: 80 }}>
        <FluidGradient seed={4} still={{ time: at(96) }} />
      </div>
    </>,
  )
  review = await openReview({ autoPump: false })
  await apply(review)
  const opacityTrack = pixelGrowMotion(1).tracks[1]!
  const check = (t: number) => {
    const cells = [...frame.querySelectorAll('[data-role="pixel-grow-cell"]')]
    expect(cells.length).toBe(4)
    cells.forEach((c, i) => {
      expect(Number(getComputedStyle(c).opacity), `格 ${i} @${t}`).toBeCloseTo(sampleTrack(opacityTrack, i, 4, t), 2)
    })
    const live = frame.querySelector<HTMLCanvasElement>('[data-slot="fluid-gradient"] canvas')!
    const ref = frame.querySelector<HTMLCanvasElement>(`[data-ref="${t}"] canvas`)!
    expect(maxDiff(pixels(live), pixels(ref)), `流体 @${t}`).toBeLessThanOrEqual(2)
  }
  review.session.stepBy(200)
  await flush()
  expect(review.session.cursor()).toBe(200)
  check(200)
  review.session.stepBy(-104)
  await apply(review)
  expect(review.session.cursor()).toBe(96)
  check(96)
})
