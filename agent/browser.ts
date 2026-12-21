import { chromium } from "playwright";
import type { Browser, Page } from "playwright";

export class BrowserSession {
  private browser: Browser | null = null;
  private page: Page | null = null;

  async open(): Promise<void> {
    this.browser = await chromium.launch({ headless: true });
    const context = await this.browser.newContext();
    this.page = await context.newPage();
  }

  async navigate(url: string): Promise<string> {
    await this.page!.goto(url, { waitUntil: "domcontentloaded", timeout: 15000 });
    return `Navigated to ${url}`;
  }

  async getUrl(): Promise<string> {
    return this.page!.url();
  }

  async getText(): Promise<string> {
    const text = await this.page!.innerText("body");
    return text.slice(0, 4000);
  }

  async fill(selector: string, value: string): Promise<string> {
    await this.page!.fill(selector, value);
    return `Filled "${selector}"`;
  }

  async click(selector: string): Promise<string> {
    // Capture the id of the element before clicking (navigation may change the page)
    const elementId = await this.page!.locator(selector).first().getAttribute("id");

    await this.page!.click(selector, { timeout: 10000 });
    await this.page!.waitForLoadState("domcontentloaded", { timeout: 10000 });

    const clicked = elementId ? `element id="${elementId}"` : `"${selector}"`;
    return `Clicked ${clicked} — now at ${this.page!.url()}`;
  }

  // Returns a structured list of HN front-page stories so the agent can
  // correlate story IDs, titles, ranks, and voted status precisely.

async getStories(): Promise<string> {
  const response = await fetch(
    "https://hacker-news.firebaseio.com/v0/topstories.json"
  );

  if (!response.ok) {
    throw new Error(`Hacker News API error: ${response.status}`);
  }

  const storyIds: number[] = await response.json();

  const stories = await Promise.all(
    storyIds.slice(0, 3).map(async (id, index) => {
      const storyResponse = await fetch(
        `https://hacker-news.firebaseio.com/v0/item/${id}.json`
      );

      if (!storyResponse.ok) {
        throw new Error(`Failed to retrieve story ${id}`);
      }

      const story = await storyResponse.json();

      return {
        rank: index + 1,
        id: story.id,
        title: story.title ?? "Untitled",
        url: story.url ?? "",
        score: story.score ?? 0,
        by: story.by ?? "Unknown",
      };
    })
  );

  return JSON.stringify(stories, null, 2);
}


  async hasClass(selector: string, className: string): Promise<string> {
    const el = this.page!.locator(selector).first();
    const classes = await el.getAttribute("class") ?? "";
    const has = classes.split(" ").includes(className);
    return has ? `"${selector}" has class "${className}"` : `"${selector}" does not have class "${className}"`;
  }

  async close(): Promise<void> {
    await this.browser?.close();
    this.browser = null;
    this.page = null;
  }
}
