import { BrowserSession } from "./browser.js";
import { createTools } from "./1-tools.js";
import { createContext } from "./3-context.js";
import { runLoop } from "./5-loop.js";
import type { LoopResult } from "./5-loop.js";

export async function runAgent(
  model: string,
  task: string,
): Promise<LoopResult> {
  const session = new BrowserSession();

  try {
    await session.open();

    const tools = createTools(session);
    const messages = createContext(task);

    const result = await runLoop(model, messages, tools);

    return result;
  } finally {
    await session.close();
  }
}
