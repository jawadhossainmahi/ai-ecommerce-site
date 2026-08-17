"use client";

import { useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  Bot,
  Sparkles,
  Send,
  X,
  ShoppingBag,
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Flag,
} from "lucide-react";
import { useAuth } from "@/context/auth-context";
import { useBranch } from "@/context/branch-context";
import { effectiveBranchId } from "@/lib/permissions";
import {
  recommendProducts,
  getBusinessInsights,
  getWelcomeMessage,
  findProductMatch,
  significantWords,
  type ProductRecommendation,
  type BestSellerInsight,
  type AttentionInsight,
} from "@/lib/assistant-engine";
import { parseCustomerMessage } from "@/lib/assistant-nlu";
import { AssistantReportService } from "@/services/assistant-report.service";
import { CategoryService } from "@/services/category.service";
import { BranchService } from "@/services/branch.service";
import { useAddToCart } from "@/hooks/use-add-to-cart";
import { ProductImage } from "@/components/storefront/product-image";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { Product } from "@/lib/types";

interface ChatMessage {
  id: string;
  role: "assistant" | "user";
  text?: string;
  recommendations?: ProductRecommendation[];
  bestSellers?: BestSellerInsight[];
  attention?: AttentionInsight[];
  productMatch?: Product;
  reportPrompt?: { query: string; resolved: boolean };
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

    if (isStaff) {
      const intent = parseCustomerMessage(text);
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
      return;
    }

    // Customer / guest. Quick-action chips ("Surprise me", "Under ৳100") always
    // want general recommendations -- never a product-lookup or report prompt.
    const isQuickAction = quickActions.includes(text);
    if (isQuickAction) {
      const intent = parseCustomerMessage(text);
      const recs = recommendProducts({ budget: intent.budget, categoryName: intent.categoryName });
      setMessages((prev) => [...prev, { id: nextId(), role: "assistant", recommendations: recs }]);
      const context =
        recs.length > 0
          ? `Recommended products: ${recs.map((r) => `${r.product.name} — ৳${r.product.price} (${r.reason})`).join("; ")}.`
          : "No matching products in stock right now.";
      void enhanceWithAi("customer", text, context).finally(() => setBusy(false));
      return;
    }

    // Free-typed text: first try to answer a specific "do you have X" style question.
    const matched = findProductMatch(text);
    if (matched) {
      setMessages((prev) => [...prev, { id: nextId(), role: "assistant", productMatch: matched }]);
      const context = `Found product: ${matched.name} — ৳${matched.price}, ${
        matched.stock > 0 ? `${matched.stock} in stock` : "currently out of stock"
      }.`;
      void enhanceWithAi("customer", text, context).finally(() => setBusy(false));
      return;
    }

    const intent = parseCustomerMessage(text);
    if (intent.budget != null || intent.categoryName != null) {
      const recs = recommendProducts({ budget: intent.budget, categoryName: intent.categoryName });
      setMessages((prev) => [...prev, { id: nextId(), role: "assistant", recommendations: recs }]);
      const context =
        recs.length > 0
          ? `Recommended products: ${recs.map((r) => `${r.product.name} — ৳${r.product.price} (${r.reason})`).join("; ")}.`
          : "No matching products in stock right now.";
      void enhanceWithAi("customer", text, context).finally(() => setBusy(false));
      return;
    }

    if (significantWords(text).length === 0) {
      // Small talk / greeting -- nothing specific to look up or report.
      setMessages((prev) => [
        ...prev,
        { id: nextId(), role: "assistant", text: 'Tell me a budget (e.g. "under ৳100") or what you\'re looking for and I\'ll find it!' },
      ]);
      setBusy(false);
      return;
    }

    // A specific-sounding ask that matched nothing -- offer to flag it for the team.
    setMessages((prev) => [...prev, { id: nextId(), role: "assistant", reportPrompt: { query: text, resolved: false } }]);
    setBusy(false);
  }

  function handleReportDecision(messageId: string, query: string, agree: boolean) {
    setMessages((prev) => prev.map((m) => (m.id === messageId ? { ...m, reportPrompt: { query, resolved: true } } : m)));
    if (agree) {
      AssistantReportService.createReport({
        branchId: branchId ?? null,
        productQuery: query,
        customerName: user?.role === "customer" ? user.name : null,
        customerEmail: user?.role === "customer" ? user.email : null,
      });
      setMessages((prev) => [
        ...prev,
        { id: nextId(), role: "assistant", text: "Thanks — I've flagged this for our team to look into." },
      ]);
    } else {
      setMessages((prev) => [
        ...prev,
        { id: nextId(), role: "assistant", text: "No problem! Let me know if there's anything else I can help with." },
      ]);
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    handleSend(input);
  }

  if (!open) {
    return (
      <div className="fixed bottom-5 right-5 z-50">
        <span className="absolute inset-0 -z-10 animate-ping rounded-full bg-primary/30 animation-duration-[2.5s]" />
        <Button onClick={handleOpen} className="h-12 gap-2 rounded-full px-4 shadow-lg shadow-primary/20" aria-label="Open assistant">
          <Bot className="size-5" />
          Assistant
          <Sparkles className="size-3.5 opacity-70" />
        </Button>
      </div>
    );
  }

  return (
    <div className="fixed right-5 bottom-5 z-50 flex h-128 w-88 max-w-[calc(100vw-2.5rem)] animate-in flex-col overflow-hidden rounded-xl border bg-card shadow-2xl duration-300 fade-in-0 zoom-in-95 slide-in-from-bottom-4">
      <div className="flex items-center justify-between border-b bg-linear-to-r from-primary/10 via-transparent to-transparent px-4 py-3">
        <div className="flex items-center gap-2 text-sm font-medium">
          <span className="relative flex size-6 items-center justify-center rounded-full bg-primary/10">
            <Sparkles className="size-3.5 text-primary" />
          </span>
          CommerceFlow Assistant
        </div>
        <Button variant="ghost" size="icon-sm" onClick={() => setOpen(false)} aria-label="Close assistant">
          <X className="size-4" />
        </Button>
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto p-3">
        {messages.map((m) => (
          <MessageBubble key={m.id} message={m} onReportDecision={handleReportDecision} />
        ))}
        {busy && (
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <span className="size-1.5 animate-bounce rounded-full bg-current [animation-delay:-0.3s]" />
            <span className="size-1.5 animate-bounce rounded-full bg-current [animation-delay:-0.15s]" />
            <span className="size-1.5 animate-bounce rounded-full bg-current" />
          </div>
        )}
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

function MessageBubble({
  message,
  onReportDecision,
}: {
  message: ChatMessage;
  onReportDecision: (messageId: string, query: string, agree: boolean) => void;
}) {
  const isUser = message.role === "user";
  const addToCart = useAddToCart();
  const categories = useMemo(() => CategoryService.getCategories(), []);
  const branches = useMemo(() => BranchService.getBranches(), []);

  return (
    <div className={cn("flex animate-in fade-in-0 slide-in-from-bottom-2 duration-200", isUser && "justify-end")}>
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

        {message.productMatch && (
          <div className="mt-2 space-y-2 rounded-md border bg-card p-2">
            <div className="flex items-center gap-2">
              <ProductImage
                categoryName={categories.find((c) => c.id === message.productMatch!.categoryId)?.name}
                className="size-12 shrink-0"
                iconClassName="size-5"
              />
              <div className="min-w-0 flex-1">
                <div className="truncate text-xs font-medium">{message.productMatch.name}</div>
                <Badge variant="outline" className="mt-0.5 text-[0.6rem]">
                  {branches.find((b) => b.id === message.productMatch!.branchId)?.name}
                </Badge>
              </div>
              <div className="shrink-0 text-xs font-semibold">৳{message.productMatch.price.toLocaleString()}</div>
            </div>
            <p className="text-[0.7rem] text-muted-foreground">
              {message.productMatch.stock > 0 ? `${message.productMatch.stock} in stock` : "Out of stock"}
            </p>
            <div className="flex gap-1.5">
              <Button size="sm" variant="outline" className="flex-1" render={<Link href={`/product/${message.productMatch.id}`} />}>
                View
              </Button>
              {message.productMatch.stock > 0 && (
                <Button size="sm" className="flex-1" onClick={() => addToCart(message.productMatch!)}>
                  Add to cart
                </Button>
              )}
            </div>
          </div>
        )}

        {message.reportPrompt && (
          <div className="mt-2 space-y-2">
            <p className="flex items-start gap-1.5 text-xs">
              <Flag className="mt-0.5 size-3 shrink-0 text-muted-foreground" />
              Sorry, I couldn&apos;t find &quot;{message.reportPrompt.query}&quot; in our catalog. Want me to let our team know
              you&apos;re looking for it?
            </p>
            {!message.reportPrompt.resolved && (
              <div className="flex gap-1.5">
                <Button
                  size="sm"
                  variant="outline"
                  className="flex-1"
                  onClick={() => onReportDecision(message.id, message.reportPrompt!.query, true)}
                >
                  <CheckCircle2 className="size-3.5" />
                  Yes, report it
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  className="flex-1"
                  onClick={() => onReportDecision(message.id, message.reportPrompt!.query, false)}
                >
                  <XCircle className="size-3.5" />
                  No thanks
                </Button>
              </div>
            )}
          </div>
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
