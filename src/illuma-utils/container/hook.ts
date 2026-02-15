import { useContext } from "react";
import { DiContext } from "./context";

export function useDiContainer() {
  return useContext(DiContext);
}
