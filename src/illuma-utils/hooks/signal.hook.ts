import { useSyncExternalStore } from "react";
import type { ReadonlySignal } from "../state";

export function useSignal<T>(signalRef: ReadonlySignal<T>): T {
  return useSyncExternalStore(signalRef.subscribe, signalRef);
}
