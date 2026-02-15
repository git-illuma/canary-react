import { makeInjectable, nodeInject } from "@illuma/core";
import { SomeService } from "../services/state.service";
import { computed } from "../illuma-utils/state";

class _HeaderService {
  private readonly service = nodeInject(SomeService);
  public readonly title = computed(() => {
    const val = this.service.dynamic();
    return `Illuma example value: ${val}`;
  });
}

export const HeaderService = makeInjectable(_HeaderService);
export type HeaderService = _HeaderService;
