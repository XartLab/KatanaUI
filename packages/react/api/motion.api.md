# @katana-ui/react/motion 公开 API

由 scripts/api-report.mjs 生成，别手改。11 个导出。

```ts
const SHAKE_S: 0.36
const SHAKE_X: number[]
const SPIN_S: 1
const STAGGER_MAX: 6
const STAGGER_S: 0.03
const exit: { type: "tween"; duration: number; ease: readonly [0.42, 0, 1, 1]; }
const gentle: { stiffness: number; damping: number; mass: number; restDelta: number; type: "spring"; }
const hover: { type: "tween"; duration: number; ease: readonly [0, 0, 0.58, 1]; }
const settle: { stiffness: number; damping: number; mass: number; restDelta: number; type: "spring"; }
const snappy: { stiffness: number; damping: number; mass: number; restDelta: number; type: "spring"; }
const staggerDelay: (number, ?: boolean) => number
```
