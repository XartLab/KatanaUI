// SPDX-License-Identifier: MIT
import { MessageBubble } from '../../src/motion/surface/message-bubble.tsx'

export function MessageBubbleUsage() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 2, width: 320, padding: '0 8px' }}>
      <MessageBubble position="first">Are we still on for Friday?</MessageBubble>
      <MessageBubble index={1} position="last">
        I can bring the slides.
      </MessageBubble>
      <div style={{ alignSelf: 'flex-end', marginTop: 8 }}>
        <MessageBubble material="glass" side="end">
          Yes, see you then
        </MessageBubble>
      </div>
    </div>
  )
}
