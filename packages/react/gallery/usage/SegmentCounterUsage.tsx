// SPDX-License-Identifier: MIT
import { useState } from 'react'
import { Button, SegmentCounter } from '../../src/index'

export function SegmentCounterUsage() {
  const [count, setCount] = useState(1289)
  return (
    <>
      <SegmentCounter height={40} transition="sequential" value={count} live="polite" />
      <SegmentCounter height={28} segments={14} value="K-03" />
      <Button onClick={() => setCount((value) => value + 7)}>Add 7</Button>
    </>
  )
}
