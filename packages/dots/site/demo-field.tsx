// SPDX-License-Identifier: MIT
// 演示用的 DotField：数据类图案（bars、line、matrix、wall）自动接上演示数据并实时往前走。
import { DotField, type DotFieldProps } from '../src/react.tsx'
import { demoFor, isDataPattern, useDemoStep } from './demo-data.ts'

function Live(props: DotFieldProps) {
  const step = useDemoStep()
  return <DotField {...demoFor(props.pattern ?? 'pulse', step)} {...props} />
}

export function DemoField(props: DotFieldProps) {
  return props.pattern && isDataPattern(props.pattern) && !props.data && !props.items ? (
    <Live {...props} />
  ) : (
    <DotField {...props} />
  )
}
