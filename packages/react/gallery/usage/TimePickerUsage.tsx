// SPDX-License-Identifier: MIT
import { useState } from 'react'
import { TimePicker } from '../../src/index'

export function TimePickerUsage() {
  const [time, setTime] = useState('09:30')
  return (
    <TimePicker
      label="Trigger time"
      value={time}
      onValueChange={setTime}
      range={{ min: '09:30', max: '15:00', step: 5 }}
      labels={{ pick: 'Pick a time', list: 'Times' }}
      locale="en-CA"
    />
  )
}
