// SPDX-License-Identifier: MIT
// 文档站构建前：把包里的 Agent 技能拷到 site/public/.well-known/agent-skills/dots/SKILL.md（只留一份源头：skills/dots/SKILL.md）。
import { copyFileSync, mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const target = join(root, 'site/public/.well-known/agent-skills/dots/SKILL.md')
mkdirSync(dirname(target), { recursive: true })
copyFileSync(join(root, 'skills/dots/SKILL.md'), target)
console.log('site-assets：技能已拷到 site/public/.well-known/')
