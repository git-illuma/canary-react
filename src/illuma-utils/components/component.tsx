import type { Provider } from "@illuma/core";
import type { ComponentType, FunctionComponent } from "react";
import { ProviderGroup } from "../container/provider";

export function createComponent<P extends object>(
  Cmp: ComponentType<P>,
  providers?: Provider[],
): FunctionComponent<P> {
  return (props: P) => (
    <ProviderGroup providers={providers}>
      <Cmp {...props} />
    </ProviderGroup>
  );
}
