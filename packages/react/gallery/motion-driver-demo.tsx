// SPDX-License-Identifier: MIT
// 「基础 · 时长与动效 · 动效驱动层」的演示（#409）：anime（RansomNote）、dotLottie（LottieAnimation）同挂在一个时钟上，定格 / 下一帧 / 继续一次对它们都生效。
import lottieWasm from '@lottiefiles/dotlottie-web/dotlottie-player.wasm?url'
import { useEffect, useState } from 'react'
import { motionClock } from '../src/lib/motion-driver/clock.ts'
import { freezeMotion, resumeMotion, stepMotion } from '../src/lib/motion-driver/control.ts'
import { setLottieWasmUrl } from '../src/lib/motion-driver/lottie.ts'
import { Button, RansomNote } from '../src/index'
import { LottieAnimation } from '../src/labs/index'
import { LOTTIE_SQUARE } from './lottie-square'

setLottieWasmUrl(lottieWasm)

export function MotionDriverDemo() {
  const [frozen, setFrozen] = useState(false)
  const [run, setRun] = useState(0)
  const [now, setNow] = useState(0)
  useEffect(() => () => resumeMotion(), [])
  const freeze = () => {
    freezeMotion()
    setFrozen(true)
    setNow(motionClock().now())
  }
  const resume = () => {
    resumeMotion()
    setFrozen(false)
  }
  return (
    <div className="gal-stack" data-gallery-motion="motion-driver">
      <div style={{ alignItems: 'center', display: 'flex', gap: 'var(--space-6)' }}>
        <RansomNote animate="assemble" key={run} seed={7} text="No signal" />
        <div style={{ height: 64, width: 64 }}>
          <LottieAnimation data={LOTTIE_SQUARE} label="Square moving left to right" loop />
        </div>
      </div>
      <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
        <Button onClick={() => setRun((n) => n + 1)} size="sm">
          重播
        </Button>
        {frozen ? (
          <>
            <Button
              onClick={() => {
                stepMotion()
                setNow(motionClock().now())
              }}
              size="sm"
            >
              下一帧（16ms）
            </Button>
            <Button onClick={resume} size="sm" variant="primary">
              继续
            </Button>
          </>
        ) : (
          <Button onClick={freeze} size="sm">
            定格
          </Button>
        )}
        <span className="k-text-caption self-center text-ink-3">
          时钟：{frozen ? `manual · ${Math.round(now)}ms` : 'raf'}
        </span>
      </div>
    </div>
  )
}
