// SPDX-License-Identifier: MIT
// 内存泄漏检查（#398）：浏览器模式、单页串行跑（并行时别的页的分配会混进同一个进程的堆）。慢档，不进 fast。
import tailwindcss from '@tailwindcss/vite'
import { playwright } from '@vitest/browser-playwright'
import { defineConfig } from 'vite-plus'
import { sourceConditions } from './vite.config.ts'

export default defineConfig({
  plugins: [tailwindcss()],
  ...sourceConditions,
  optimizeDeps: { include: ['budoux'] },
  test: {
    include: ['memleak/**/*.memleak.test.tsx'],
    css: true,
    maxWorkers: 1,
    fileParallelism: false,
    testTimeout: 180_000,
    browser: {
      enabled: true,
      headless: true,
      connectTimeout: 180_000,
      provider: playwright({ launchOptions: { args: ['--js-flags=--expose-gc'] } }),
      instances: [{ browser: 'chromium' }],
      viewport: { width: 800, height: 600 },
    },
  },
})
