import { askClaude, ClaudeConfigError } from "@/lib/claude-message";

export async function POST(request: Request) {
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return Response.json({ error: "JSON body required" }, { status: 400 });
  }

  const prompt = readPrompt(payload);
  if (!prompt) {
    return Response.json({ error: "prompt is required" }, { status: 400 });
  }

  try {
    const answer = await askClaude(prompt);
    return Response.json({ text: answer.text, urls: answer.urls });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Claude request failed";
    const status = error instanceof ClaudeConfigError ? 500 : 502;
    return Response.json({ error: message }, { status });
  }
}

function readPrompt(payload: unknown): string | null {
  if (typeof payload !== "object" || payload === null || !("prompt" in payload)) return null;
  const prompt = payload.prompt;
  if (typeof prompt !== "string") return null;
  const trimmed = prompt.trim();
  return trimmed.length > 0 ? trimmed : null;
}
