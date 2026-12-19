// SPDX-License-Identifier: MIT
export declare function parseChange(name: string, text: string): { section: string; body: string }
export declare function fold(
  changelog: string,
  version: string,
  date: string,
  changes: readonly { section: string; body: string }[],
): string
