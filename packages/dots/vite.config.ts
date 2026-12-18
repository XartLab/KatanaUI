// SPDX-License-Identifier: MIT
import { defaultClientConditions, defineConfig } from 'vite-plus'

// 点阵包自己的 Vite+ 配置：单测、格式化、代码检查，以及文档站（site/，`pnpm dev:site` / `pnpm build:site`）。
// 格式化与代码检查的规则跟 packages/react、packages/logos 一致，改的时候几处一起改。
export default defineConfig({
  base: process.env.SITE_BASE ?? '/',
  resolve: { conditions: ['katana-source', ...defaultClientConditions] },
  test: {
    environment: 'node',
    isolate: false,
    include: ['src/**/*.test.{ts,tsx}'],
    reporters: process.env.CI ? ['default', ['junit', { outputFile: 'test-results/junit-dots.xml' }]] : ['default'],
  },
  fmt: {
    semi: false,
    singleQuote: true,
    printWidth: 120,
    ignorePatterns: ['**/*.md', 'lib/**', 'site/dist/**', 'site/public/**'],
  },
  lint: {
    plugins: ['eslint', 'typescript', 'unicorn', 'oxc', 'react'],
    options: { typeAware: true, denyWarnings: true, reportUnusedDisableDirectives: 'deny' },
    ignorePatterns: ['lib/**', 'site/dist/**'],
    rules: {
      'typescript/unbound-method': 'off',
      'no-unused-vars': ['warn', { argsIgnorePattern: '^_', ignoreRestSiblings: true }],
    },
  },
})
