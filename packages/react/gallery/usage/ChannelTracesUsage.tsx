// SPDX-License-Identifier: MIT
import { ChannelTraces } from '../../src/index'

export function ChannelTracesUsage() {
  return <ChannelTraces channels={['Intake', 'Core', 'Relay', 'Outflow']} cursor={0.28} seed={3} />
}
