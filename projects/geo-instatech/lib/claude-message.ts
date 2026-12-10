const MESSAGES_URL = "https://api.anthropic.com/v1/messages";
const ANTHROPIC_VERSION = "2026-10-21";

const WEB_SEARCH = {
  type: "web_search_20250305",
  name: "web_search",
  max_uses: 3,
} as const;

export type ClaudeUsage = {
  readonly inputTokens: number;
  readonly outputTokens: number;
  readonly cacheReadTokens: number;
  readonly cacheWriteTokens: number;
  readonly webSearchRequests: number;
};

export type ClaudeAnswer = {
  readonly text: string;
  readonly urls: readonly string[];
  readonly stopReason: string | null;
  readonly usage: ClaudeUsage;
};

export class ClaudeConfigError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ClaudeConfigError";
  }
}

export class ClaudeRequestError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ClaudeRequestError";
    this.status = status;
  }
}

export function readClaudeMessage(body: unknown): ClaudeAnswer {
  if (!isRecord(body) || !Array.isArray(body.content)) {
    throw new ClaudeRequestError("Claude response has no content", 502);
  }

  const parts: string[] = [];
  const urls: string[] = [];
  for (const block of body.content) {
    if (!isRecord(block) || block.type !== "text" || typeof block.text !== "string") {
      continue;
    }
    if (block.text.length > 0) parts.push(block.text);
    if (!Array.isArray(block.citations)) continue;
    for (const citation of block.citations) {
      if (!isRecord(citation) || citation.type !== "web_search_result_location") continue;
      if (typeof citation.url !== "string" || urls.includes(citation.url)) continue;
      urls.push(citation.url);
    }
  }

  return {
    text: parts.join(""),
    urls,
    stopReason: typeof body.stop_reason === "string" ? body.stop_reason : null,
    usage: readUsage(body.usage),
  };
}

export function claudeCallCost(usage: ClaudeUsage): number {
  const over = usage.inputTokens > 100_000;
  const inputRate = over ? 0.5 : 0.1;
  const outputRate = over ? 2.5 : 0.5;
  const cacheReadRate = over ? 0.05 : 0.01;
  const cacheWriteRate = over ? 0.625 : 0.125;
  return (
    (usage.inputTokens / 1_000_000) * inputRate +
    (usage.outputTokens / 1_000_000) * outputRate +
    (usage.cacheReadTokens / 1_000_000) * cacheReadRate +
    (usage.cacheWriteTokens / 1_000_000) * cacheWriteRate +
    usage.webSearchRequests * 0.01
  );
}

export async function askClaude(prompt: string): Promise<ClaudeAnswer> {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  const model = process.env.ANTHROPIC_MODEL;
  if (!apiKey) throw new ClaudeConfigError("ANTHROPIC_API_KEY is not set");
  if (!model) throw new ClaudeConfigError("ANTHROPIC_MODEL is not set");

  const response = await fetch(MESSAGES_URL, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": ANTHROPIC_VERSION,
    },
    body: JSON.stringify({
      model,
      max_tokens: 4096,
      messages: [{ role: "user", content: prompt }],
      tools: [WEB_SEARCH],
    }),
    signal: AbortSignal.timeout(120_000),
  });

  const raw = await response.text();
  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    throw new ClaudeRequestError(
      `Claude response was not JSON (${response.status})`,
      response.status,
    );
  }

  if (!response.ok) {
    const message = errorMessage(body, response.status);
    throw new ClaudeRequestError(redactSecrets(message), response.status);
  }

  return readClaudeMessage(body);
}

function readUsage(value: unknown): ClaudeUsage {
  const usage = isRecord(value) ? value : {};
  const server = isRecord(usage.server_tool_use) ? usage.server_tool_use : {};
  return {
    inputTokens: numberField(usage.input_tokens),
    outputTokens: numberField(usage.output_tokens),
    cacheReadTokens: numberField(usage.cache_read_input_tokens),
    cacheWriteTokens: numberField(usage.cache_creation_input_tokens),
    webSearchRequests: numberField(server.web_search_requests),
  };
}

function errorMessage(body: unknown, status: number): string {
  if (isRecord(body) && isRecord(body.error) && typeof body.error.message === "string") {
    return body.error.message;
  }
  return `Claude request failed (${status})`;
}

function redactSecrets(value: string): string {
  return value.replace(/sk-ant-[A-Za-z0-9_-]+/g, "[redacted]");
}

function numberField(value: unknown): number {
  return typeof value === "number" && Number.isFinite(value) ? value : 0;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}
