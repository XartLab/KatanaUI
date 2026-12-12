// SPDX-License-Identifier: MIT
import { useState } from 'react'
import { Button, ImageLoading } from '../../src/index'

const PICTURE =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200"><rect width="320" height="200" fill="#2a2a2a"/><circle cx="210" cy="110" r="40" fill="#f2f2f2"/><path d="M0 160 L110 110 L200 160 L320 120 L320 200 L0 200Z" fill="#111"/></svg>',
  )

export function ImageLoadingUsage() {
  const [done, setDone] = useState(false)
  return (
    <div style={{ display: 'grid', gap: 8, width: 320 }}>
      <Button size="sm" onClick={() => setDone((value) => !value)}>
        {done ? 'Generate again' : 'Finish'}
      </Button>
      <div style={{ height: 200 }}>
        <ImageLoading alt="Sun over hills" src={PICTURE} status={done ? 'done' : 'waiting'} />
      </div>
    </div>
  )
}
