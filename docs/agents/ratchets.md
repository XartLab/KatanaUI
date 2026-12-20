# 棘轮：动效、架构、视觉

三个棘轮共同的规矩：违规逐文件计数，只许比基线少；修掉的跑各自的 `--lower` 一起提交；例外在那一行写原因；基线不手改调高。

**动效棘轮**

- 棘轮 `src/motion-ratchet.test.ts`（规则在 `packages/react/scripts/motion-ratchet.mjs` 文件头）：违规逐文件计数，只许比 `src/motion-baseline.json` 少；修掉的跑 `node scripts/motion-ratchet.mjs --lower` 一起提交；例外在那一行写 `motion-ok: 原因`。基线不手改调高。

**架构棘轮**（#461 M2，取法 ELY NSH UI 的分层与「相似件合并为 variant」）：`scripts/arch-ratchet.mjs` 守四项，逐项只许比 `scripts/arch-baseline.json` 少，新件四项都得是 0；fast 改了源码就跑它，全量在 `scripts/arch-ratchet.test.ts`。修掉的跑 `node scripts/arch-ratchet.mjs --lower`。
- 分层：L0 `lib`、`theme`、`fonts`、src 根下的工具文件 → L1 `primitives`、`layout` → L2 `katana`、`motion`、`patterns` → L3 `quotes`、`quant`、`cn`、`ai`、`blocks`、`scenarios` → L4 `a2ui`、`labs`、出口桶。低层不引高层（`import type` 与动态 `import()` 也算）；L3 之间互引照常。新建顶层目录先在脚本的 `LAYERS` 里定层，不登记直接报错。
- props：一个件的 props 表不超过 8 项。复杂件把细项收进分组对象（`columns`、`format`、`labels`、`slots` 这类），不往顶层平铺。
- 外观不用布尔：`bare`、`fill`、`show*`、`hide*` 这类写成 `variant` 枚举（零值就是默认），尺寸最多三档。行为类布尔在脚本的 `BEHAVIOR` 里（`default`、`allow`、`auto`、`enable`、`disable`、`is` 开头的整类算行为）。
- 相似件：两个件的渲染树指纹相似度 ≥ 0.45 就报，多半该合成一个件的 variant、原名做别名导出。
- a2ui 与 labs 不查 props、外观布尔、相似件（a2ui 跟着 A2UI 协议，labs 是实验件），分层照查。
- 基线只降不升。两种情况例外：确属不同的件、确属行为的布尔，在基线的 `allow` 里登记 `{ kind, key, why }`，原因不能空，审查时看；件改名或移动，在同一个 PR 里把基线里的旧 key 原样改成新 key，数不变。

**视觉棘轮**（#518，取法 Tern 的 design-rulebook：能机械判断的设计规则做成检查，不靠人再看）：`packages/react/scripts/design-ratchet.mjs` 数四类，逐文件计数，只许比 `src/design-baseline.json` 少，新文件必须是 0；fast 改了源码就跑（不到 1 秒），全量在 `src/design-ratchet.test.ts`。
- `scale` 直接读色阶（`var(--bg-N|--ink-N|--signal-*|--alpha-white-N)` 与 `bg-ink-2` 这类类名）：读 characteristics 与语义 token。
- `shadow` 阴影里写死颜色：用 `var(--shadow-*)`。
- `literal` 阴影之外的裸颜色（`#hex`、`rgb()`、`hsl()`）：去 `tokens.json` 找或加；`color-mix()` 拿令牌派生色不算。
- `nudge` 像素微调对齐（`top: 1px`、`mt-px`、`translateY(-1px)`）：靠盒子与基线对齐，一像素对不齐是量错了（diagnose-layout-shift）。
- 修掉的跑 `node scripts/design-ratchet.mjs --lower` 一起提交；几何本身的偏移（角标、勾）在那一行写 `design-ok: 原因`。基线不手改调高。
- Tern 里偏口味的禁令（侧边色条、文字按钮不做胶囊、不许大写）没有进检查：它们属于「已定的设计决定」，要用户定了再加。
