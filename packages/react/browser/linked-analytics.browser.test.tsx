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

const items: Record<string, React.ReactNode> = {
  'ai-insight-card': <AiInsightCardUsage />,
  'data-link': <DataLinkUsage />,
  beeswarm: <BeeswarmUsage />,
  'agent-handoffs': <AgentHandoffsUsage />,
  'branch-graph': <BranchGraphUsage />,
  'comparison-matrix': <ComparisonMatrixUsage />,
  'sortable-table': <SortableTableUsage />,
  'ai-insight-card-narrow': <AnalyticsExample id="ai-insight-card" mode="mixed" />,
  'data-link-narrow': <AnalyticsExample id="data-link" mode="large" />,
  'beeswarm-narrow': <AnalyticsExample id="beeswarm" mode="mixed" />,
  'agent-handoffs-narrow': <AnalyticsExample id="agent-handoffs" mode="mixed" />,
  'branch-graph-narrow': <AnalyticsExample id="branch-graph" mode="mixed" />,
  'comparison-matrix-narrow': <AnalyticsExample id="comparison-matrix" mode="mixed" />,
  'sortable-table-narrow': <AnalyticsExample id="sortable-table" mode="mixed" />,
  'sunburst-narrow': <AnalyticsExample id="sunburst" mode="mixed" />,
}
for (const theme of ['graphite', 'console'] as const) {
  describe(theme, () => {
    for (const [name, node] of Object.entries(items)) {
      test(name, async () => {
        const narrow = name.endsWith('-narrow')
        await page.viewport(narrow ? 400 : 1000, narrow ? 980 : 1100)
        await mount(
          <MotionPreference value="reduce">
            <div style={{ width: narrow ? 330 : 720 }}>{node}</div>
          </MotionPreference>,
          theme,
        )
        await settled()
        await expect(page.getByTestId('frame')).toMatchScreenshot(theme + '-analytics-' + name)
      })
    }
  })
}
