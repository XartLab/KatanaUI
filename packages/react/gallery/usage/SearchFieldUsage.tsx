// SPDX-License-Identifier: MIT
import { useState } from 'react'
import { SearchField } from '../../src/index'

export function SearchFieldUsage() {
  const [query, setQuery] = useState('600519')
  return (
    <div style={{ width: 240 }}>
      <SearchField label="搜索品种" value={query} onValueChange={setQuery} labels={{ clear: '清空搜索' }} />
    </div>
  )
}
