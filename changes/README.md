# 未发版的改动

一个改动一个文件（#461）：`changes/<分支名或件名>.md`，第一行写段名，后面是条目，格式与 `CHANGELOG.md` 一样（写给用组件库的人看，破坏性改动写 _Breaking：改了什么、怎么改_）。

```md
Added

- **`BreadthDial` 上涨占比表盘。** ……
```

段名只能是 `Added`、`Changed`、`Fixed`。发版时 `node packages/react/scripts/changelog.mjs vX.Y.Z` 把这里的文件按段并进 `CHANGELOG.md` 的新版本段，再删掉这些文件；本文件不动。
