"use client";

import { useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import { Bot, Sparkles, Send, X, ShoppingBag, TrendingUp, AlertTriangle } from "lucide-react";
import { useAuth } from "@/context/auth-context";
import { useBranch } from "@/context/branch-context";
import { effectiveBranchId } from "@/lib/permissions";
import {
  recommendProducts,
  getBusinessInsights,
  getWelcomeMessage,
  type ProductRecommendation,
  type BestSellerInsight,
  type AttentionInsight,
} from "@/lib/assistant-engine";
import { parseCustomerMessage } from "@/lib/assistant-nlu";
import { ProductImage } from "@/components/storefront/product-image";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface ChatMessage {
  id: string;
  role: "assistant" | "user";
  text?: string;
  recommendations?: ProductRecommendation[];
  bestSellers?: BestSellerInsight[];
  attention?: AttentionInsight[];
  ai?: boolean;
}

let idCounter = 0;
function nextId() {
  idCounter += 1;
  return `msg-${idCounter}`;
}

export function AssistantWidget() {
  const { user } = useAuth();
  const { selectedBranchId } = useBranch();
  const isStaff = !!user && user.role !== "customer";
  const branchId = user ? effectiveBranchId(user, selectedBranchId) : undefined;

  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);

  const quickActions = useMemo(
    () =>
      isStaff
        ? ["Best sellers", "What needs attention?"]
        : ["Under ৳50", "Under ৳100", "Under ৳200", "Surprise me"],
    [isStaff]
  );

  function ensureWelcome() {
    setMessages((prev) => (prev.length > 0 ? prev : [{ id: nextId(), role: "assistant", text: getWelcomeMessage(user) }]));
  }

  function handleOpen() {
    setOpen(true);
    ensureWelcome();
  }

  async function enhanceWithAi(audience: "customer" | "staff", userText: string, context: string) {
    try {
      const res = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: userText, context, audience }),
      });
      if (!res.ok) return;
      const data = (await res.json()) as { reply: string | null };
      if (data.reply) {
        setMessages((prev) => [...prev, { id: nextId(), role: "assistant", text: data.reply!, ai: true }]);
      }
    } catch {
      // Optional enhancement only — the local structured reply above already
      // answered the question, so a network/provider failure here is silent.
    }
  }

  function handleSend(raw: string) {
    const text = raw.trim();
    if (!text || busy) return;

    setMessages((prev) => [...prev, { id: nextId(), role: "user", text }]);
    setInput("");
    setBusy(true);

    const intent = parseCustomerMessage(text);

    if (isStaff) {
      const { bestSellers, attention } = getBusinessInsights(branchId);
      const showAttention = intent.wantsAttention || !intent.wantsBestSellers;
      const showBestSellers = intent.wantsBestSellers || !intent.wantsAttention;
      setMessages((prev) => [
        ...prev,
        {
          id: nextId(),
          role: "assistant",
          bestSellers: showBestSellers ? bestSellers : undefined,
          attention: showAttention ? attention : undefined,
        },
      ]);
      const context = [
        showBestSellers && bestSellers.length > 0
          ? `Best sellers: ${bestSellers.map((b) => `${b.product.name} (${b.unitsSold} sold)`).join(", ")}.`
          : "",
        showAttention && attention.length > 0
          ? `Needs attention: ${attention.map((a) => `${a.product.name} — ${a.reason}`).join("; ")}.`
          : "",
      ]
        .filter(Boolean)
        .join(" ");
      void enhanceWithAi("staff", text, context || "No standout data to report right now.").finally(() => setBusy(false));
    } else {
      const recs = recommendProducts({ budget: intent.budget, categoryName: intent.categoryName });
      setMessages((prev) => [...prev, { id: nextId(), role: "assistant", recommendations: recs }]);
      const context =
        recs.length > 0
          ? `Recommended products: ${recs.map((r) => `${r.product.name} — ৳${r.product.price} (${r.reason})`).join("; ")}.`
          : "No matching products in stock right now.";
      void enhanceWithAi("customer", text, context).finally(() => setBusy(false));
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    handleSend(input);
  }

  if (!open) {
    return (
      <Button
        onClick={handleOpen}
        className="fixed bottom-5 right-5 z-50 h-12 gap-2 rounded-full px-4 shadow-lg"
        aria-label="Open assistant"
      >
        <Bot className="size-5" />
        Assistant
      </Button>
    );
  }

  return (
    <div className="fixed bottom-5 right-5 z-50 flex h-[32rem] w-[22rem] max-w-[calc(100vw-2.5rem)] flex-col overflow-hidden rounded-xl border bg-card shadow-2xl">
      <div className="flex items-center justify-between border-b px-4 py-3">
        <div className="flex items-center gap-2 font-medium text-sm">
          <Sparkles className="size-4 text-primary" />
          CommerceFlow Assistant
        </div>
        <Button variant="ghost" size="icon-sm" onClick={() => setOpen(false)} aria-label="Close assistant">
          <X className="size-4" />
        </Button>
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto p-3">
        {messages.map((m) => (
          <MessageBubble key={m.id} message={m} />
        ))}
        {busy && <p className="text-xs text-muted-foreground">Thinking…</p>}
      </div>

      <div className="border-t p-2">
        <div className="mb-2 flex flex-wrap gap-1.5">
          {quickActions.map((action) => (
            <button
              key={action}
              type="button"
              onClick={() => handleSend(action)}
              className="rounded-full border px-2.5 py-1 text-xs text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              {action}
            </button>
          ))}
        </div>
        <form onSubmit={handleSubmit} className="flex gap-2">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={isStaff ? "Ask about sales or inventory…" : "e.g. shoes under 100…"}
            className="flex-1"
          />
          <Button type="submit" size="icon" disabled={!input.trim() || busy} aria-label="Send">
            <Send className="size-4" />
          </Button>
        </form>
      </div>
    </div>
  );
}

function MessageBubble({ message }: { message: ChatMessage }) {
  const isUser = message.role === "user";
  return (
    <div className={cn("flex", isUser && "justify-end")}>
      <div
        className={cn(
          "max-w-[85%] rounded-lg px-3 py-2 text-sm",
          isUser ? "bg-primary text-primary-foreground" : "bg-muted text-foreground"
        )}
      >
        {message.text && (
          <p className="flex items-start gap-1.5">
            {message.ai && <Sparkles className="mt-0.5 size-3 shrink-0 text-primary" />}
            <span>{message.text}</span>
          </p>
        )}

        {message.recommendations && message.recommendations.length > 0 && (
          <div className="mt-2 space-y-2">
            {message.recommendations.map((rec) => (
              <Link
                key={rec.product.id}
                href={`/product/${rec.product.id}`}
                className="flex items-center gap-2 rounded-md border bg-card p-2 hover:border-primary/50"
              >
                <ProductImage className="size-10 shrink-0" iconClassName="size-4" />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-xs font-medium">{rec.product.name}</div>
                  <div className="text-[0.7rem] text-muted-foreground">{rec.reason}</div>
                </div>
                <div className="shrink-0 text-xs font-semibold">৳{rec.product.price.toLocaleString()}</div>
              </Link>
            ))}
          </div>
        )}
        {message.recommendations && message.recommendations.length === 0 && (
          <p className="text-xs text-muted-foreground">No matching products in stock right now.</p>
        )}

        {message.bestSellers && (
          <div className="mt-2">
            <div className="mb-1 flex items-center gap-1 text-[0.7rem] font-medium text-muted-foreground">
              <TrendingUp className="size-3" /> Best sellers
            </div>
            {message.bestSellers.length === 0 && <p className="text-xs text-muted-foreground">No sales recorded yet.</p>}
            <div className="space-y-1">
              {message.bestSellers.map((b) => (
                <div key={b.product.id} className="flex items-center justify-between rounded-md border bg-card px-2 py-1.5 text-xs">
                  <span className="truncate">{b.product.name}</span>
                  <span className="shrink-0 text-muted-foreground">{b.unitsSold} sold</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {message.attention && (
          <div className="mt-2">
            <div className="mb-1 flex items-center gap-1 text-[0.7rem] font-medium text-muted-foreground">
              <AlertTriangle className="size-3" /> Needs attention
            </div>
            {message.attention.length === 0 && <p className="text-xs text-muted-foreground">Nothing urgent right now.</p>}
            <div className="space-y-1">
              {message.attention.map((a) => (
                <div key={a.product.id} className="rounded-md border bg-card px-2 py-1.5 text-xs">
                  <div className="flex items-center gap-1 font-medium">
                    <ShoppingBag className="size-3 shrink-0" />
                    <span className="truncate">{a.product.name}</span>
                  </div>
                  <div className="text-[0.7rem] text-muted-foreground">{a.reason}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
