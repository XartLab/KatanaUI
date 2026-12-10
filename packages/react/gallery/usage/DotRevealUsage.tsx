// SPDX-License-Identifier: MIT
import { useState } from 'react'
import { Button } from '../../src/index'
import { DotReveal } from '../../src/motion/effect/dot-reveal.tsx'

const PICTURE =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200"><rect width="320" height="200" fill="#26304a"/><circle cx="210" cy="110" r="40" fill="#f2c47a"/><path d="M0 160 L110 110 L200 160 L320 120 L320 200 L0 200Z" fill="#111"/></svg>',
  )

export function DotRevealUsage() {
  const [done, setDone] = useState(false)
  return (
    <div style={{ display: 'grid', gap: 8, width: 320 }}>
      <Button size="sm" onClick={() => setDone((value) => !value)}>
        {done ? 'Generate again' : 'Finish'}
      </Button>
      <div style={{ height: 200 }}>
        <DotReveal alt="Sun over hills" className="h-full w-full" src={PICTURE} status={done ? 'done' : 'waiting'} />
      </div>
    </div>
  )
}
