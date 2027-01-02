// SPDX-License-Identifier: MIT
// 改自 SmoothUI textarea（https://github.com/educlopez/smoothui ，MIT，© 2024 Eduardo Calvo）：行为是原生 textarea，样子与 Input 同一套（multiline 变体），默认三行高。
import type { ComponentProps } from 'react'
import { cn } from '../lib/cn.ts'
import { inputSizeOf, inputVariants, type InputSize } from './input.tsx'

/** 多行文本框：与 Input 同一套皮肤，竖向可拖；rows 决定初始高度，下单备注、策略说明这类几行的文字用它。variant="bare" 去掉外框皮肤与默认行数，给画布/表格行内编辑用。 */
function Textarea({
  className,
  size: sizeProp,
  variant = 'default',
  rows,
  ...props
}: Omit<ComponentProps<'textarea'>, 'size'> & {
  /** Font size: sm uses the data type size, md (default) the body size; `'default'` is the deprecated name of md. */
  size?: InputSize | 'default'
  /** Skin: default uses the boxed input surface; bare omits the box skin and default rows for inline canvas/cell editors. */
  variant?: 'default' | 'bare'
}) {
  const size = inputSizeOf(sizeProp)
  const bare = variant === 'bare'
  return (
    <textarea
      data-slot="textarea"
      data-size={size}
      data-variant={bare ? 'bare' : undefined}
      rows={rows ?? (bare ? undefined : 3)}
      className={cn(!bare && [inputVariants({ size, multiline: true }), 'resize-y py-1.5'], className)}
      {...props}
    />
  )
}

export { Textarea }
