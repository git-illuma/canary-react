import { makeInjectable } from "@illuma/core";
import { linkedSignal, signal } from "../illuma-utils/state";

class _SomeService {
  public readonly static = "some service value";

  public readonly dynamic = signal(0);
  public readonly linked = linkedSignal(() => this.dynamic() * 2);

  public increment() {
    this.dynamic.update((prev) => prev + 1);
  }

  public incDouble() {
    this.linked.update((prev) => prev + 2);
  }
}

export const SomeService = makeInjectable(_SomeService);
export type SomeService = _SomeService;
