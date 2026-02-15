import { SignalContext } from "./context";
import type {
  iLinkedSignalState,
  iLinkedSignalWithComputation,
  iSignalStateSymb,
  LinkedSignal,
  LinkedSignalArg,
  ReadonlySignal,
} from "./types";
import { SIGNAL_SYMBOL } from "./types";
import { defaultEqual, isSignal } from "./utils";

export function linkedSignal<K>(src: () => K): LinkedSignal<K>;
export function linkedSignal<K, T>(
  cfg: iLinkedSignalWithComputation<K, T>,
): LinkedSignal<T>;
export function linkedSignal<K, T = K>(
  arg: LinkedSignalArg<K, T>,
): LinkedSignal<K, T> {
  let equal = defaultEqual<T>;

  let srcFn: () => K;
  let sources: Set<ReadonlySignal<K>>;
  let computation: (
    srcVal: K,
    prev: { source: K; prevValue: T } | undefined,
  ) => T;

  if (typeof arg === "function") {
    if (isSignal(arg)) {
      srcFn = () => arg();
      sources = new Set([arg as ReadonlySignal<K>]);
      computation = (srcVal) => srcVal as unknown as T;
    } else {
      srcFn = () => arg();
      sources = SignalContext.scan(arg);
      computation = () => arg() as unknown as T;
    }
  } else {
    srcFn = arg.source;
    computation = arg.computation;
    sources = new Set([arg.source]);
    equal = arg.equal ?? defaultEqual;
  }

  const _state: iLinkedSignalState<T> = {
    value: computation(srcFn(), undefined),
    listeners: new Set(),
    cleanups: new Set(),
    deps: sources,
  };

  const signalRef = function () {
    if (SignalContext.isContextOpen) SignalContext.register(signalRef);
    if (_state.listeners.size === 0) {
      const sourceVal = srcFn();
      const next = computation(sourceVal, {
        source: sourceVal,
        prevValue: _state.value,
      });
      _state.value = next;
    }

    return _state.value;
  } as LinkedSignal<K, T> & iSignalStateSymb<T>;

  const passUpdate = () => {
    if (_state.listeners.size === 0) return;

    const sourceVal = srcFn();
    const next = computation(sourceVal, {
      source: sourceVal,
      prevValue: _state.value,
    });

    if (equal(_state.value, next)) return;

    _state.value = next;
    for (const l of _state.listeners) l(_state.value);
  };

  Object.defineProperty(signalRef, SIGNAL_SYMBOL, { value: _state });

  Object.defineProperty(signalRef, "set", {
    value: function (value: T) {
      const prev = _state.value;
      if (equal(prev, value)) return;

      _state.value = value;
      for (const l of _state.listeners) l(value);
    },
  });

  Object.defineProperty(signalRef, "update", {
    value: function (fn: (prev: T) => T) {
      const prev = _state.value;
      const next = fn(prev);
      signalRef.set(next);
    },
  });

  Object.defineProperty(signalRef, "subscribe", {
    value: function (listener: (val: T) => void) {
      if (_state.listeners.size === 0) {
        for (const caller of _state.deps) {
          const cleanupFn = caller.subscribe(passUpdate);
          _state.cleanups.add(cleanupFn);
        }

        const sourceVal = srcFn();
        const next = computation(sourceVal, {
          source: sourceVal,
          prevValue: _state.value,
        });

        _state.value = next;
        listener(next);
      }

      _state.listeners.add(listener);

      return () => {
        _state.listeners.delete(listener);
        if (_state.listeners.size === 0) {
          for (const cleanupFn of _state.cleanups) cleanupFn();
          _state.cleanups.clear();
        }
      };
    },
  });

  Object.freeze(signalRef);
  return signalRef;
}
