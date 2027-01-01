// SPDX-License-Identifier: MIT
// 组件级截图（Vitest 浏览器模式 + pixelgate）：只渲染改了的件、直接在浏览器里截，不先构建整站。
// 快速模式用它；整页的 423 张仍由 `pnpm vr`（pixelgate run）在合并前跑。
import tailwindcss from '@tailwindcss/vite'
import { playwright } from '@vitest/browser-playwright'
import { availableParallelism } from 'node:os'
import { PixelgateReporter, pixelgateScreenshots } from 'pixelgate-cli/vitest'
import { defineConfig } from 'vite-plus'
import { katanaShotFonts } from './shot/fonts-plugin.ts'
import { sourceConditions } from './vite.config.ts'

export default defineConfig({
  // katanaShotFonts：browser/render.tsx 引的 shot/fonts.css 靠它变成真正的 @font-face（中文只用仓库自带的字体，#202）。
  plugins: [tailwindcss(), katanaShotFonts()],
  ...sourceConditions,
  // 预构建要在开页前就知道全部依赖：budoux（中文断行）只在部分件里按需引入，冷缓存时跑到一半才被发现，
  // Vite 重新预构建并整页重载，正在加载的那个测试文件 60s 内起不来（main 上 derivatives / cn-pack / gaps 轮流中招）。
  // 动效驱动层的三家引擎（#409）与审核时间轴的 GSDevTools（#413）同理：只有用到动效的测试文件才引，冷缓存时半路发现会整页重载。
  optimizeDeps: {
    include: [
      'react-dom/server',
      'budoux',
      'animejs/animation',
      'animejs/engine',
      'gsap/gsap-core',
      'gsap/CSSPlugin',
      'gsap/ScrollTrigger',
      'gsap/GSDevTools',
      '@lottiefiles/dotlottie-web',
    ],
  },
  test: {
    include: ['browser/**/*.browser.test.tsx'],
    setupFiles: ['browser/setup.ts'],
    // 本地也不写参考图（#345）：Vitest 默认本地等于 'new'，缺参考图就写一张、测试照过，Windows 上没有 chromium-win32 基线时每张都这样假绿。
    // 跟 CI 一样缺图、对不上都失败；收新图显式加 -u，或用 pixelgate approve（见文档站「开发接入 → 视觉回归」）。
    update: 'none',
    // Vitest 默认不处理 CSS（换成空）；截图要真样式。
    css: true,
    // 自建机上整套 13 个文件一起开页，WebGL 件（SwiftShader 软渲）把 CPU 占满，别的页「等元素稳定」超时（#219，main 的 run 45412157714 有 5 个超时）：
    // 同时最多 4 页；CI 上整条测试给 60s（#190：main 949e9867 的 dither-chart、strategy-report-panes 超 15s），本地 30s。
    // CI 上同机还有 e2e 四片（各 4 个 worker）与 gate 在跑，4 页并行时「等元素稳定」「motion 弹簧不走」随机超时（#337 的 CI：expandable-navbar、context-menu、word-build），CI 降到 2 页。
    maxWorkers: Math.min(process.env.CI ? 2 : 4, availableParallelism()),
    testTimeout: process.env.CI ? 60_000 : 30_000,
    // CI 上另写一份 JUnit（test-results/ 已被 .gitignore），自建机的 ci-pool 靠它认出每条测试的红绿与偶发失败；文件名按套件区分。
    reporters: [
      'default',
      new PixelgateReporter({ outDir: '.pixelgate-unit' }),
      ...(process.env.CI
        ? [['junit', { outputFile: 'test-results/junit-react-shots.xml' }] satisfies ['junit', object]]
        : []),
    ],
    browser: {
      enabled: true,
      headless: true,
      // 浏览器会话默认 60s 内要连上；自建机被 e2e/gate 占满时 chromium 起不来（#337 的 shots：22 个文件一个都没跑，Failed to connect to the browser session）。
      connectTimeout: 180_000,
      provider: playwright(),
      instances: [{ browser: 'chromium' }],
      viewport: { width: 480, height: 320 },
      expect: { toMatchScreenshot: { ...pixelgateScreenshots({ outDir: '.pixelgate-unit' }), timeout: 10_000 } },
    },
  },
})
