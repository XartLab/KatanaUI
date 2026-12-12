// 自动生成（scripts/api-report.mjs）：公开接口快照，不手改。接口变了跑 pnpm api 更新，并在 CHANGELOG 写给用户看的说明。
export type StorageLike = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;
export type PersistedStateOptions<T> = {
  /** 存档版本；改了就丢掉旧存档。 */
  version: number;
  /** 存储；省略用 localStorage（拿不到时只在内存里）。 */
  storage?: StorageLike;
  /** 读出来的值形状不对就返回 false，当没存过。 */
  validate?: (value: unknown) => value is T;
};
/** 读存档；没有、坏了、版本不符、形状不对都是 undefined。 */
export declare function readPersisted<T>(key: string, { version, storage, validate }: PersistedStateOptions<T>): T | undefined;
/** 像 useState，但值存进存储；第三项是回到初始值并清掉存档。 */
export declare function usePersistedState<T>(key: string, initial: T, options: PersistedStateOptions<T>): readonly [T, (next: T | ((previous: T) => T)) => void, () => void];
