// SPDX-License-Identifier: MIT
import { describe, expect, test } from 'vite-plus/test'
import { page } from 'vite-plus/test/browser'
import { MotionPreference } from '../src/index'
import { AnalyticsExample } from '../gallery/analytics-examples'
import { AiInsightCardUsage } from '../gallery/usage/AiInsightCardUsage'
import { DataLinkUsage } from '../gallery/usage/DataLinkUsage'
import { BeeswarmUsage } from '../gallery/usage/BeeswarmUsage'
import { AgentHandoffsUsage } from '../gallery/usage/AgentHandoffsUsage'
import { BranchGraphUsage } from '../gallery/usage/BranchGraphUsage'
import { ComparisonMatrixUsage } from '../gallery/usage/ComparisonMatrixUsage'
import { SortableTableUsage } from '../gallery/usage/SortableTableUsage'
import { mount } from './render'
import { settled } from './settle'

const samples = {
  'ai-insight-card': AiInsightCardUsage,
  'data-link': DataLinkUsage,
  beeswarm: BeeswarmUsage,
  'agent-handoffs': AgentHandoffsUsage,
  'branch-graph': BranchGraphUsage,
  'comparison-matrix': ComparisonMatrixUsage,
  'sortable-table': SortableTableUsage,
}
for (const theme of ['graphite', 'console'] as const) {
  describe(theme, () => {
    for (const [id, Demo] of Object.entries(samples)) {
      test(id, async () => {
        await page.viewport(1000, 1100)
        await mount(
          <MotionPreference value="reduce">
            <div style={{ width: 720 }}>
              <Demo />
            </div>
          </MotionPreference>,
          theme,
        )
        await settled()
        await expect(page.getByTestId('frame')).toMatchScreenshot(theme + '-analytics-' + id)
      })
    }
    for (const id of [...Object.keys(samples), 'sunburst']) {
      test(id + '-narrow', async () => {
        await page.viewport(400, 980)
        await mount(
          <MotionPreference value="reduce">
            <div style={{ width: 330 }}>
              <AnalyticsExample id={id} mode={id === 'data-link' ? 'large' : 'mixed'} />
            </div>
          </MotionPreference>,
          theme,
        )
        await settled()
        await expect(page.getByTestId('frame')).toMatchScreenshot(theme + '-analytics-' + id + '-narrow')
      })
    }
  })
}
