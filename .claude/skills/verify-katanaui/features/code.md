# Code 行内代码

## Sub-features

- `code-command` 句中的命令默认带一层浅底，连续空格保持原样。
- `code-id` 列表中的提交编号和分支名只用等宽文字，不增加左右留白。
- `code-copy` 在窄列中，长分支名保持单行，末尾出现省略号。选中后复制应得到完整分支名。

## How to get to it (user POV)

打开文档站「读数与状态 → Code 行内代码」，地址 `#/code`。

## Driving it with kui.mjs

在 `[data-gallery="code"]` 内查看命令、提交编号和长分支名。自动化走 `browser/readouts.browser.test.tsx` 的 `code` 用例，分别在 Graphite 和 Console 比对宽度、文本选择与复制内容。

## Gotchas

示例命令 `git switch  main` 在 switch 与 main 之间有两个空格。复制的分支名应为 `feature/portfolio-execution-cost-reconciliation`，不带省略号。
