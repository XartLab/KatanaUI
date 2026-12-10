// 临时：给预览页打成一个包（不提交）
import base from './vite.config.ts'
export default {
  ...base,
  base: './',
  build: {
    outDir: '/tmp/site-preview',
    emptyOutDir: true,
    chunkSizeWarningLimit: 100000,
    rolldownOptions: { output: { inlineDynamicImports: true } },
    rollupOptions: { output: { inlineDynamicImports: true } },
  },
}
