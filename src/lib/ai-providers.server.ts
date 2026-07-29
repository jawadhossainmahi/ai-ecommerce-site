import Anthropic from "@anthropic-ai/sdk";

/**
 * Optional AI enhancement layer for the assistant widget. Server-only —
 * never import this from a client component, since it reads API keys from
 * process.env. Every branch is wrapped so a missing key, network failure, or
 * provider error just falls through to the next provider (or to null),
 * letting the caller fall back to the local rule-based engine.
 */

export interface AssistantAIInput {
  system: string;
  userMessage: string;
}

async function tryAnthropic(input: AssistantAIInput): Promise<string | null> {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) return null;
  try {
    const client = new Anthropic({ apiKey });
    const response = await client.messages.create({
      model: process.env.ASSISTANT_MODEL || "claude-opus-5",
      max_tokens: 300,
      output_config: { effort: "low" },
      system: input.system,
      messages: [{ role: "user", content: input.userMessage }],
    });
    const textBlock = response.content.find((block) => block.type === "text");
    const text = textBlock && "text" in textBlock ? textBlock.text.trim() : "";
    return text || null;
  } catch {
    return null;
  }
}

/** Covers OpenAI itself plus any OpenAI-compatible endpoint (Groq, Together, local models, etc). */
async function tryOpenAiCompatible(input: AssistantAIInput): Promise<string | null> {
  const apiKey = process.env.OPENAI_API_KEY || process.env.AI_API_KEY;
  if (!apiKey) return null;
  try {
    const baseUrl = process.env.OPENAI_BASE_URL || process.env.AI_API_BASE_URL || "https://api.openai.com/v1";
    const res = await fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || process.env.AI_MODEL || "gpt-4o-mini",
        max_tokens: 300,
        messages: [
          { role: "system", content: input.system },
          { role: "user", content: input.userMessage },
        ],
      }),
    });
    if (!res.ok) return null;
    const data = await res.json();
    const text = data?.choices?.[0]?.message?.content;
    return typeof text === "string" && text.trim() ? text.trim() : null;
  } catch {
    return null;
  }
}

/** Tries every configured provider in turn; returns null (never throws) if none succeed. */
export async function generateAssistantReply(input: AssistantAIInput): Promise<string | null> {
  return (await tryAnthropic(input)) ?? (await tryOpenAiCompatible(input));
}
