// SPDX-License-Identifier: MIT
// 点阵场 DotField 在 @katana-ui/dots（2026-12-04 拆成单独的包，有自己的文档站）；这里转出，原来的用法不变。
// 组件库转出的几件先接上动效驱动层（dots-wiring：统一时钟、MotionPreference、令牌时长缓动）再画。
import {
  DotAgent as BaseDotAgent,
  DotCountdown as BaseDotCountdown,
  DotField as BaseDotField,
  DotIdenticon as BaseDotIdenticon,
  DotNumber as BaseDotNumber,
  type DotAgentProps,
  type DotCountdownProps,
  type DotFieldProps,
  type DotIdenticonProps,
  type DotNumberProps,
} from '@katana-ui/dots/react'
import { wireDots } from './dots-wiring.ts'

export {
  formatTimeLeft,
  useDotSequence,
  type DotAgentProps,
  type DotAgentStep,
  type DotCountdownProps,
  type DotIdenticonProps,
  type DotNumberProps,
  type DotFieldProps,
  type DotStep,
} from '@katana-ui/dots/react'

export function DotField(props: DotFieldProps) {
  wireDots()
  return <BaseDotField {...props} />
}

export function DotAgent(props: DotAgentProps) {
  wireDots()
  return <BaseDotAgent {...props} />
}

export function DotNumber(props: DotNumberProps) {
  wireDots()
  return <BaseDotNumber {...props} />
}

export function DotIdenticon(props: DotIdenticonProps) {
  wireDots()
  return <BaseDotIdenticon {...props} />
}

export function DotCountdown(props: DotCountdownProps) {
  wireDots()
  return <BaseDotCountdown {...props} />
}
