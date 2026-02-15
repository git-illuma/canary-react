import "./App.css";
import Header from "./components/Header";
import { useSignal, useDependency } from "./illuma-utils/hooks";
import { SomeService } from "./services/state.service";

function App() {
  const service = useDependency(SomeService);
  const dynamic = useSignal(service.dynamic);
  const linked = useSignal(service.linked);

  return (
    <>
      <Header />
      <main>
        This is the main content
        <p>Counter: {dynamic}</p>
        <p>Linked Counter: {linked}</p>
        <button onClick={() => service.increment()}>Increment</button>
        <button onClick={() => service.incDouble()}>Increment Double</button>
      </main>
      <footer>Service Value: {service.static}</footer>
    </>
  );
}

export default App;
