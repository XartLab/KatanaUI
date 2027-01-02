# 2027-01-02 核心 barrel 静态依赖改为 optional peerDependencies

- **想解决什么**：升级 KATANAview 到 KatanaUI main（含 #622）时，验证将 12 个依赖移入 optional peerDependencies 是否可由消费方无痛构建。
- **试了什么**：先拆分 `whiteboard.css` 解除 `@xyflow/react/dist/base.css` 报错，再用 Vite 8 / Rolldown 构建 KATANAview（不装这 12 个可选依赖）。
- **前后实测**：拆 CSS 前卡在 `Can't resolve '@xyflow/react/dist/base.css'`；拆 CSS 后仍报 65 条 `[MISSING_EXPORT]`（Vite 将未装的 optional peer 映射为空模块 `__vite-optional-peer-dep:*`，静态 barrel `export *` 直接构建失败）。
- **留还是弃**：弃（仅保留已有独立子路径 `./a2ui` 的 3 个 optional peer，将核心 barrel 静态引入的 12 个依赖恢复回 `dependencies`，并加单测守住）。
- **下次别再**：未先拆出独立子路径导出（如 `./whiteboard`）且未用不装 optional peer 的消费方跑 Vite/Rolldown 构建前，不要把核心 barrel 静态依赖改成 optional peerDependency。
