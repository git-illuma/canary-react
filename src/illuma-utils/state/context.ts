/* eslint-disable @typescript-eslint/no-explicit-any */
import type { ReadonlySignal } from "./types";

export abstract class SignalContext {
  private static readonly _contextStack: Set<ReadonlySignal<any>>[] = [];

  public static get isContextOpen() {
    return this._contextStack.length > 0;
  }

  public static scan<T>(computation: () => T): Set<ReadonlySignal<any>> {
    const context = new Set<ReadonlySignal<any>>();
    this._contextStack.push(context);

    try {
      computation();
    } catch {
      // No-op
    } finally {
      this._contextStack.pop();
    }

    return context;
  }

  public static register<T>(signalRef: ReadonlySignal<T>) {
    const currentContext = this._contextStack[this._contextStack.length - 1];
    if (currentContext) {
      currentContext.add(signalRef);
    }
  }
}
