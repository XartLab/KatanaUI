// SPDX-License-Identifier: MIT
import { useState } from 'react'
import { SearchField } from '../../src/index'

export function SearchFieldUsage() {
  const [query, setQuery] = useState('600519')
  return (
    <div style={{ width: 240 }}>
      <SearchField label="Search symbols" value={query} onValueChange={setQuery} labels={{ clear: 'Clear search' }} />
    </div>
  )
}
