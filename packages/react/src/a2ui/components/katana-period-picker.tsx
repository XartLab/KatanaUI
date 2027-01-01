// SPDX-License-Identifier: MIT
import { createComponentImplementation } from '@a2ui/react'
import type { ComponentApi } from '@a2ui/web_core'
import { CommonSchemas } from '@a2ui/web_core/v1_0'
import { z } from 'zod'
import { PeriodPicker } from '../../patterns/period-picker.tsx'
import { Cell, weightSchema } from '../support.tsx'

const periods = z.array(z.object({ id: z.string().min(1), label: z.string().min(1) }).strict()).max(500)
export const KatanaPeriodPickerApi = {
  name: 'KatanaPeriodPicker',
  schema: z
    .object({
      periods: z
        .object({ fy: periods, q: periods, ttm: periods })
        .strict()
        .describe(
          'Available fiscal years, quarters and trailing twelve month windows, oldest first. Use unique IDs within each list.',
        ),
      frequency: CommonSchemas.DynamicString.describe('fy, q or ttm. Bind to /params/period/frequency.'),
      start: CommonSchemas.DynamicString.describe('First period ID, inclusive. Bind to /params/period/start.'),
      end: CommonSchemas.DynamicString.describe('Last period ID, inclusive. Bind to /params/period/end.'),
      labels: z
        .object({
          frequency: z.string(),
          start: z.string(),
          end: z.string(),
          empty: z.string(),
          fy: z.string(),
          q: z.string(),
          ttm: z.string(),
        })
        .strict()
        .describe('Localized labels for the controls and empty state.'),
      '@checks': CommonSchemas.Checkable.shape['@checks'],
      weight: weightSchema,
    })
    .strict(),
} satisfies ComponentApi

export const KatanaPeriodPicker = createComponentImplementation(KatanaPeriodPickerApi, ({ props }) => {
  const { frequency, periods, labels } = props
  const errors = props.validationErrors ?? []
  return (
    <Cell weight={props.weight}>
      <PeriodPicker
        periods={periods}
        labels={labels}
        value={{
          frequency: frequency === 'fy' || frequency === 'ttm' ? frequency : 'q',
          start: props.start ?? '',
          end: props.end ?? '',
        }}
        onValueChange={(next) => {
          if (next.frequency !== frequency) props.setFrequency?.(next.frequency)
          if (next.start !== props.start) props.setStart?.(next.start)
          if (next.end !== props.end) props.setEnd?.(next.end)
        }}
      />
      {errors.length > 0 ? <span role="alert">{errors.join(' ')}</span> : null}
    </Cell>
  )
})
