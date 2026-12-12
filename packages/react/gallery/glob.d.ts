// SPDX-License-Identifier: MIT
// usage.ts、source-map.ts、guidance 用到 Vite 的 import.meta.glob；只声明本包用到的这一种写法（import.meta.env 的声明在 src/env.d.ts），不引整套 vite/client 类型（它会带进 DOM 之外的一堆全局声明）。
interface ImportMeta {
  glob(
    pattern: string | readonly string[],
    options: { eager: true; query?: string; import?: string },
  ): Record<string, unknown>
}
