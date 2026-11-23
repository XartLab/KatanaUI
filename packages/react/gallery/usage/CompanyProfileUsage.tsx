// SPDX-License-Identifier: MIT
import { CompanyProfile } from '../../src/quotes'

// Sample data, not a real company.
export function CompanyProfileUsage() {
  return (
    <div style={{ width: '100%', maxWidth: 520 }}>
      <CompanyProfile
        title="Company profile"
        facts={[
          { id: 'sector', label: 'Sector', value: 'Sample sector' },
          { id: 'industry', label: 'Industry', value: 'Sample industry' },
          { id: 'employees', label: 'Employees (FY)', value: '12.4K' },
          { id: 'founded', label: 'Founded', value: '1998' },
        ]}
        description="Sample Corp. is a made-up company used to show the layout of this card. It designs, makes and sells sample goods to sample customers in several sample regions, and it also runs a small sample services business. The text goes on for a while so that it does not fit in four lines: once it overflows, a button under it expands the full description and collapses it again."
        labels={{ more: 'Show more', less: 'Show less', empty: 'No company profile' }}
      />
    </div>
  )
}
