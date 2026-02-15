import { SignalContext } from "./context";
import type {
  WritableSignal,
  iReadonlySignalState,
  iSignalOptions,
  iSignalStateSymb,
} from "./types";
import { SIGNAL_SYMBOL } from "./types";
import { defaultEqual } from "./utils";

export function signal<T>(): WritableSignal<T | undefined>;
export function signal<T>(defaultValue: T): WritableSignal<T>;
export function signal<T>(
  defaultValue?: T | undefined,
  opts?: iSignalOptions<T>,
): WritableSignal<T | undefined> {
  const equal = opts?.equal ?? defaultEqual;
  const _state: iReadonlySignalState<T | undefined> = {
    value: defaultValue,
    listeners: new Set(),
  };

  const signalRef = function () {
    if (SignalContext.isContextOpen) SignalContext.register(signalRef);
    return _state.value;
  } as WritableSignal<T | undefined> & iSignalStateSymb<T | undefined>;

  Object.defineProperty(signalRef, SIGNAL_SYMBOL, { value: _state });

  Object.defineProperty(signalRef, "set", {
    value: function (value: T) {
      const prev = _state.value as T;
      if (equal(prev, value)) return;

      _state.value = value;
      for (const l of _state.listeners) l(value);
    },
  });

  Object.defineProperty(signalRef, "update", {
    value: function (fn: (prev: T) => T) {
      const prev = _state.value as T;
      const next = fn(prev);
      signalRef.set(next);
    },
  });

  Object.defineProperty(signalRef, "subscribe", {
    value: function (listener: (val: T | undefined) => void) {
      _state.listeners.add(listener);
      return () => _state.listeners.delete(listener);
    },
  });

  Object.freeze(signalRef);
  return signalRef;
}
