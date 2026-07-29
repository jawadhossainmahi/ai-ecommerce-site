import { NextResponse } from "next/server";
import { generateAssistantReply } from "@/lib/ai-providers.server";

interface AssistantRequestBody {
  message: string;
  context: string;
  audience: "customer" | "staff";
}

const SYSTEM_PROMPTS: Record<AssistantRequestBody["audience"], string> = {
  customer:
    "You are the CommerceFlow storefront assistant, a friendly shopping helper for a multi-branch retail site. " +
    "You are given a list of real products already selected for this shopper by the store's own recommendation " +
    "engine — never invent products, prices, or stock levels beyond what's listed. Write a short (2-3 sentence), " +
    "warm reply that helps the shopper pick, referencing the given products by name. Do not use markdown.",
  staff:
    "You are the CommerceFlow business assistant for store staff. You are given real sales and inventory data " +
    "already computed by the store's analytics engine — never invent numbers beyond what's listed. Write a short " +
    "(2-4 sentence), direct, actionable reply highlighting what matters most. Do not use markdown.",
};

export async function POST(request: Request) {
  let body: AssistantRequestBody;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ reply: null }, { status: 400 });
  }

  if (!body.message || !body.context || !body.audience) {
    return NextResponse.json({ reply: null }, { status: 400 });
  }

  const userMessage = `Shopper/staff message: "${body.message}"\n\nData already computed for this reply:\n${body.context}`;

  const reply = await generateAssistantReply({
    system: SYSTEM_PROMPTS[body.audience],
    userMessage,
  });

  return NextResponse.json({ reply });
}
