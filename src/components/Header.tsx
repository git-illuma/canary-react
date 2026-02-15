import { createComponent, useDependency } from "../illuma-utils";
import { useSignal } from "../illuma-utils/hooks";
// import { LIFECYCLE_NODE } from "../illuma-utils/lifecycle";
// import { SomeService } from "../services/state.service";
import { HeaderService } from "./header.service";

const Header = createComponent(() => {
  const service = useDependency(HeaderService);
  const title = useSignal(service.title);

  return <header>{title}</header>;
}, [
  HeaderService,
  // LIFECYCLE_NODE.withAlias(SomeService)
]);

export default Header;
