export const SIGNAL_SYMBOL = Symbol("illuma-state-signal");

export interface iSignalOptions<T> {
  equal?: (prev: T, next: T) => boolean;
}

export interface iSignalStateSymb<T> {
  readonly [SIGNAL_SYMBOL]: iReadonlySignalState<T>;
}

// Readonly signal
export type ReadonlySignal<T> = (() => T) & {
  readonly subscribe: (listener: (val: T) => void) => () => void;
};

export interface iReadonlySignalState<T> {
  value: T;
  readonly listeners: Set<(val: T) => void>;
}

// Writable signal
export type WritableSignal<T> = ReadonlySignal<T> & {
  readonly set: (val: T) => void;
  readonly update: (fn: (prev: T) => T) => void;
};

export interface iComputedSignalState<T> extends iReadonlySignalState<T> {
  readonly deps: Set<ReadonlySignal<unknown>>;
  readonly cleanups: Set<() => void>;
}

// Linked signal
export type LinkedSignal<K, T = K> = WritableSignal<T>;
export type LinkedSignalArg<K, T> =
  | iLinkedSignalWithComputation<K, T>
  | (() => K);

export interface iLinkedSignalWithComputation<K, T> {
  readonly equal?: (prev: T, next: T) => boolean;
  readonly source: ReadonlySignal<K>;
  readonly computation: (
    srcVal: K,
    prev: { source: K; prevValue: T } | undefined,
  ) => T;
}

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export interface iLinkedSignalState<T> extends iComputedSignalState<T> {}
