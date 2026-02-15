import { SignalContext } from "./context";
import type {
  iSignalOptions,
  ReadonlySignal,
  iComputedSignalState,
  iSignalStateSymb,
} from "./types";
import { SIGNAL_SYMBOL } from "./types";
import { defaultEqual } from "./utils";

export function computed<T>(
  computation: () => T,
  opts?: iSignalOptions<T>,
): ReadonlySignal<T> {
  const equal = opts?.equal ?? defaultEqual;

  const _state: iComputedSignalState<T> = {
    value: computation(),
    listeners: new Set(),
    cleanups: new Set(),
    deps: SignalContext.scan(computation),
  };

  const passUpdate = () => {
    if (_state.listeners.size === 0) return;

    const next = computation();
    if (equal(_state.value, next)) return;

    _state.value = next;
    for (const l of _state.listeners) l(_state.value);
  };

  const signalRef = function () {
    if (SignalContext.isContextOpen) SignalContext.register(signalRef);
    if (_state.listeners.size === 0) {
      const next = computation();
      _state.value = next;
    }

    return _state.value;
  } as ReadonlySignal<T> & iSignalStateSymb<T>;

  Object.defineProperty(signalRef, SIGNAL_SYMBOL, { value: _state });

  Object.defineProperty(signalRef, "subscribe", {
    value: function (listener: (val: T) => void) {
      if (_state.listeners.size === 0) {
        for (const caller of _state.deps) {
          const cleanupFn = caller.subscribe(passUpdate);
          _state.cleanups.add(cleanupFn);
        }

        const next = computation();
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
