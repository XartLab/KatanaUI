// SPDX-License-Identifier: MIT
import { FactList } from '../../src/quotes'

export function FactListUsage() {
  return (
    <FactList
      label="Open, 09:30 to 10:00"
      items={[
        { label: 'Change', value: '+0.58%', tone: 'up' },
        { label: 'High', value: '3118.42', note: '09:58' },
        { label: 'Low', value: '3099.10', note: '09:31' },
        { label: 'Drawdown', value: '-0.21%', tone: 'down', note: '09:44' },
        { label: 'Volume', value: '31%' },
      ]}
    />
  )
}
