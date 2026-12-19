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
    // CI 上另写一份 JUnit（test-results/ 已被 .gitignore），自建机的 ci-pool 靠它认出每条测试的红绿与偶发失败；文件名按套件区分。
    reporters: process.env.CI
      ? ['default', ['junit', { outputFile: 'test-results/junit-react-memleak.xml' }]]
      : ['default'],
    css: true,
    maxWorkers: 1,
    fileParallelism: false,
    testTimeout: 180_000,
    browser: {
      enabled: true,
      headless: true,
      connectTimeout: 180_000,
      provider: playwright(),
      instances: [{ browser: 'chromium' }],
      viewport: { width: 800, height: 600 },
    },
  },
})
