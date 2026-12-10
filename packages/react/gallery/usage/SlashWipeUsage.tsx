// SPDX-License-Identifier: MIT
import { useState } from 'react'
import { Button, SlashWipe } from '../../src/index'

export function SlashWipeUsage() {
  const [page, setPage] = useState(1)
  return (
    <>
      <Button onClick={() => setPage((value) => (value % 3) + 1)}>Next chapter</Button>
      <SlashWipe transitionKey={page}>
        <div style={{ padding: 16 }}>Chapter {page}</div>
      </SlashWipe>
    </>
  )
}
