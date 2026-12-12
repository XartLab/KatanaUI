// SPDX-License-Identifier: MIT
import { useState } from 'react'
import { FreshnessBadge, useNow, type FreshnessState } from '../../src/index'

// Thresholds are the caller's: here 5 s counts as live, 60 s as delayed.
const stateOf = (ageS: number): FreshnessState => (ageS < 5 ? 'live' : ageS < 60 ? 'delayed' : 'stalled')
const STATUS = { live: 'Live', delayed: 'Delayed', stalled: 'Stalled', closed: 'Closed', waiting: 'Waiting for data' }

export function FreshnessBadgeUsage() {
  const [fetchedAt, setFetchedAt] = useState(() => Date.now())
  const now = useNow() // ticks every second; only this component re-renders
  const ageS = Math.max(0, Math.floor((now - fetchedAt) / 1000))
  const state = stateOf(ageS)
  return (
    <FreshnessBadge
      state={state}
      status={STATUS[state]}
      reading={`${ageS}s ago`}
      details={[
        { label: 'Source', value: 'Demo feed' },
        { label: 'Refresh', value: 'Every 3 s' },
      ]}
      onReload={() => setFetchedAt(Date.now())}
      reloadHint="Click to refetch"
    />
  )
}
