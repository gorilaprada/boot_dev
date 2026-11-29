import { startREPL } from "./repl.js";
import { initState } from "./state.js";

function main() {
  const state = initState(1000 * 60 * 2) // 2 minutes ;
  startREPL(state);
}

main();
