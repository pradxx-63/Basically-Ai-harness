
import { runAgent } from "./6-harness.js";

// AI model
const MODEL = "openai/gpt-4o-mini";

// Read-only task for the AI agent

const TASK = `
Retrieve the top 3 stories from Hacker News using browser_get_stories.

For each story:
1. Display its rank and title.
2. Include its URL.
3. Explain what the headline is about in one or two sentences.
4. Do not invent facts or claim to have read the full article.

Finish with a short overall summary.
Do not click, upvote, or modify anything.
`.trim();


console.log(`Model: ${MODEL}`);
console.log(`Task: summarize the top 3 Hacker News stories\n`);

try {
  const result = await runAgent(MODEL, TASK);

  console.log(`\nAnswer: ${result.answer}`);
  console.log(`Stopped by: ${result.stoppedBy}`);
  console.log(`Iterations: ${result.iterations}`);
} catch (error) {
  console.error("Agent failed:", error);
  process.exitCode = 1;
}
