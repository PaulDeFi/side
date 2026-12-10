import assert from "node:assert/strict";
import test from "node:test";
import { claudeCallCost, readClaudeMessage } from "./claude-message.ts";

test("cited urls come from web search citations, not every result", () => {
  const answer = readClaudeMessage({
    stop_reason: "end_turn",
    usage: {
      input_tokens: 1000,
      output_tokens: 200,
      server_tool_use: { web_search_requests: 1 },
    },
    content: [
      {
        type: "server_tool_use",
        name: "web_search",
        input: { query: "rénovation Boulogne" },
      },
      {
        type: "web_search_tool_result",
        content: [
          {
            type: "web_search_result",
            url: "https://example.com/consulted",
            title: "Consulted",
          },
        ],
      },
      {
        type: "text",
        text: "Master Rénovation est cité.",
        citations: [
          {
            type: "web_search_result_location",
            url: "https://www.masterrenovation92.fr/",
            title: "Master Rénovation",
          },
          {
            type: "web_search_result_location",
            url: "https://www.masterrenovation92.fr/",
            title: "Master Rénovation",
          },
        ],
      },
    ],
  });

  assert.equal(answer.text, "Master Rénovation est cité.");
  assert.deepEqual(answer.urls, ["https://www.masterrenovation92.fr/"]);
  assert.equal(answer.usage.webSearchRequests, 1);
  assert.equal(claudeCallCost(answer.usage), 1000 / 1_000_000 * 0.1 + 200 / 1_000_000 * 0.5 + 0.01);
});
