import { render, screen, fireEvent } from "@testing-library/react";
import App from "./App";
import { IllumaRoot } from "./illuma-utils";
import { SomeService } from "./services/state.service";
import type { Provider } from "@illuma/core";

describe("App", () => {
  it("renders initial state", () => {
    const providers: Provider[] = [SomeService];
    render(
      <IllumaRoot providers={providers}>
        <App />
      </IllumaRoot>,
    );

    expect(screen.getByText(/This is the main content/i)).toBeInTheDocument();
    expect(screen.getByText("0")).toBeInTheDocument();
  });

  it("increments counter when button is clicked", async () => {
    const providers: Provider[] = [SomeService];
    render(
      <IllumaRoot providers={providers}>
        <App />
      </IllumaRoot>,
    );

    const button = screen.getByText("Increment");
    fireEvent.click(button);

    expect(await screen.findByText("1")).toBeInTheDocument();
  });
});
