// SPDX-License-Identifier: MIT
import { useState } from 'react'
import { ColorPicker } from '../../src/index'

export function ColorPickerUsage() {
  const [color, setColor] = useState('#eebd30')
  const [swatches, setSwatches] = useState(['#eebd30', '#5fae8c', '#f2607c'])
  return (
    <ColorPicker
      label="MA20 line"
      value={color}
      onValueChange={setColor}
      background="#101010"
      swatches={swatches}
      onSwatchesChange={setSwatches}
      labels={{
        area: 'Saturation and brightness',
        areaValue: (saturation, brightness) => `Saturation ${saturation}%, brightness ${brightness}%`,
        hue: 'Hue',
        alpha: 'Opacity',
        input: 'Color value',
        format: (name) => `Format ${name}, switch`,
        eyeDropper: 'Pick from the screen',
        swatches: 'Saved colors',
        save: 'Save this color',
        contrast: { caption: 'On the chart', AAA: 'AAA', AA: 'AA', large: 'Large only', fail: 'Fails' },
      }}
    />
  )
}
