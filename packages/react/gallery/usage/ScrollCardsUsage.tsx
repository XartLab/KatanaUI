// SPDX-License-Identifier: MIT
import { ScrollCards } from '../../src/motion/effect/scroll-cards.tsx'

const PHOTOS = ['Mist', 'Coast', 'Ridge', 'Old town']

export function ScrollCardsUsage() {
  return (
    <ScrollCards cardWidth={180} height={240} label="Album" mode="stack">
      {PHOTOS.map((name) => (
        <div
          key={name}
          style={{
            height: 140,
            padding: 12,
            borderRadius: 'var(--radius-overlay)',
            border: '1px solid var(--k-container-borderColor)',
            background: 'var(--k-container-primary-background)',
          }}
        >
          {name}
        </div>
      ))}
    </ScrollCards>
  )
}
