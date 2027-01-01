// SPDX-License-Identifier: MIT
// 行内命令与标识符。行为参考 ELY NSH #0063（MIT），基于原生 code 实现，保留完整文本供选择复制。
// https://github.com/ELY-Open-Source/ELY-NSH-Shadcn-Components/blob/8a171aba9978750a5a6f7ba8229e38d617dc9515/crates/ely-shadcn/src/styled/code.rs
import { cn } from '../lib/cn.ts'

export type CodeVariant = 'muted' | 'plain'

export type CodeProps = {
  /** Literal inline code, including repeated spaces. */
  text: string
  /** A subtle surface for commands, or unpadded text for identifiers. Defaults to muted. */
  variant?: CodeVariant
  /** Extra classes on the native code element. */
  className?: string
}

/** A selectable single line of code. Overflow is clipped visually without shortening the source text. */
export function Code({ text, variant = 'muted', className }: CodeProps) {
  return (
    <code data-slot="code" data-variant={variant} className={cn('k-inline-code', className)} title={text}>
      {text}
    </code>
  )
}
