// SPDX-License-Identifier: MIT
export declare function genDocsIndex(): number
export declare function docPageFiles(): string[]
export declare function docPageIds(): string[]
export declare function pickDocPageFiles(entries: readonly (string | Buffer)[]): string[]
export declare function ownDocPageIds(changed: readonly string[], ids?: readonly string[]): string[]
export declare function ensureGenerated(): void
