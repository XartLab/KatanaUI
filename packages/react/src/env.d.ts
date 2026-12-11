// SPDX-License-Identifier: MIT
// Vite 往 import.meta.env 里注入的几项：只声明本包用到的，不引整套 vite/client 类型。别的打包工具里 env 不存在，读时用 ?.。
interface ImportMeta {
  readonly env: {
    /** Vite 注入的站点前缀（SITE_BASE），文档站引 public/ 里的文件用。 */
    readonly BASE_URL: string
    /** Vite 的开发构建为 true；动效驱动层的属性归属检查只在开发时开。 */
    readonly DEV?: boolean
  }
}
