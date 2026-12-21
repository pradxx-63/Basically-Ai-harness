import { runAgent } from "./6-harness.js";

// AI model
const MODEL = "openai/gpt-4o-mini";

// Task for the AI agent
const TASK = `
Upvote a story on Hacker News.

Go to https://news.ycombinator.com.
Call browser_get_stories to see ranked stories with their IDs and voted status.
Find the highest-ranked story where alreadyVoted is false.
Click its upvote arrow using the exact selector: a[id="up_STORYID"] (replace STORYID with the actual id).

After clicking, call browser_get_stories again.
Verify that the same story has alreadyVoted set to true.
Only report success if this verification passes.
`.trim();

console.log(`Model: ${MODEL}`);
console.log(`Task: upvote on Hacker News\n`);

try {
  const result = await runAgent(MODEL, TASK);

  console.log(`\nAnswer: ${result.answer}`);
  console.log(`Stopped by: ${result.stoppedBy}`);
  console.log(`Iterations: ${result.iterations}`);
} catch (error) {
  console.error("Agent failed:", error);
  process.exitCode = 1;
}
