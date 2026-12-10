// SPDX-License-Identifier: MIT
import { BookCard } from '../../src/motion/surface/book-card.tsx'

export function BookCardUsage() {
  return (
    <BookCard cover={<div style={{ padding: 16 }}>Field notes</div>} label="Open field notes">
      <div style={{ padding: 16 }}>Page one: the inside of the card.</div>
    </BookCard>
  )
}
