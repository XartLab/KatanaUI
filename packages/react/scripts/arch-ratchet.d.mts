// SPDX-License-Identifier: MIT
export declare const KINDS: readonly string[]
export declare function layerOf(rel: string): number
export declare function layerViolations(file: string, text: string): number
export declare function isAppearanceBool(prop: { name: string; type: string }): boolean
export declare function shingles(text: string): Set<string> | null
export declare function jaccard(a: Set<string>, b: Set<string>): number
export declare const APP_NAME_RE: RegExp
export declare function stripAppComments(text: string, file?: string): string
export declare function appNameViolations(text: string): number
export declare function appNameCodeViolations(text: string, file?: string): number
type Counts = Record<string, Record<string, number>> & { allow?: { kind: string; key: string; why: string }[] }
export declare function archRatchetNeeded(changed: readonly string[]): boolean
export declare function scan(options?: {
  exports?: Record<string, { kind: string; source: string; props: { name: string; type: string }[] }>
}): Counts
export declare function readBaseline(): Counts
export declare function compare(
  now: Counts,
  base: Counts,
): {
  over: { kind: string; key: string; n: number; base: number }[]
  under: { kind: string; key: string; n: number; base: number }[]
}
export declare const BASELINE_PATH: string
