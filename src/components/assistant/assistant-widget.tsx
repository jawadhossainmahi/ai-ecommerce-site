"use client";

import { useMemo, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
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
  getBusinessInsights,
  getWelcomeMessage,
  findProductMatch,
  significantWords,
  type BestSellerInsight,
  type AttentionInsight,
} from "@/lib/assistant-engine";
import { parseCustomerMessage } from "@/lib/assistant-nlu";
import { AssistantReportService } from "@/services/assistant-report.service";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface ChatMessage {
  id: string;
  role: "assistant" | "user";
  text?: string;
  bestSellers?: BestSellerInsight[];
  attention?: AttentionInsight[];
  reportPrompt?: { query: string; resolved: boolean };
  ai?: boolean;
}

let idCounter = 0;
function nextId() {
  idCounter += 1;
  return `msg-${idCounter}`;
}

export function AssistantWidget() {
  const router = useRouter();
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

  /** Sends the shopper straight to the real shop search with the resolved filters applied. */
  function goToShop(params: { categoryName?: string; budget?: number }) {
    const sp = new URLSearchParams();
    if (params.categoryName) sp.set("category", params.categoryName);
    if (params.budget != null) sp.set("maxPrice", String(params.budget));
    const href = `/shop${sp.toString() ? `?${sp.toString()}` : ""}`;
    setOpen(false);
    router.push(href);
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

  async function handleSend(raw: string) {
    const text = raw.trim();
    if (!text || busy) return;

    setMessages((prev) => [...prev, { id: nextId(), role: "user", text }]);
    setInput("");
    setBusy(true);

    if (isStaff) {
      const intent = await parseCustomerMessage(text);

      // Only surface business data when it was actually asked for -- a greeting or an
      // unrelated message ("hi there", "looking for dress") should get a reply in kind,
      // not a silent dump of best sellers / attention data nobody asked for.
      if (!intent.wantsBestSellers && !intent.wantsAttention) {
        const isGreeting = significantWords(text).length === 0;
        setMessages((prev) => [
          ...prev,
          {
            id: nextId(),
            role: "assistant",
            text: isGreeting
              ? `Hi${user ? ` ${user.name.split(" ")[0]}` : ""}! Ask me for "best sellers" or "what needs attention" and I'll pull the numbers.`
              : 'I can help with "best sellers" or "what needs attention" for your branch. Try one of those!',
          },
        ]);
        setBusy(false);
        return;
      }

      const { bestSellers, attention } = await getBusinessInsights(branchId);
      const showAttention = intent.wantsAttention;
      const showBestSellers = intent.wantsBestSellers;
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
      const intent = await parseCustomerMessage(text);
      const label = intent.categoryName
        ? intent.categoryName
        : intent.budget != null
          ? `everything under ৳${intent.budget.toLocaleString()}`
          : "our full catalog";
      setMessages((prev) => [...prev, { id: nextId(), role: "assistant", text: `Taking you to ${label}…` }]);
      setBusy(false);
      goToShop({ categoryName: intent.categoryName, budget: intent.budget });
      return;
    }

    // Free-typed text: first try to answer a specific "do you have X" style question --
    // a single specific product should open its own page, not a card buried in the chat.
    const matched = await findProductMatch(text);
    if (matched) {
      setMessages((prev) => [
        ...prev,
        { id: nextId(), role: "assistant", text: `Found it — taking you to ${matched.name}.` },
      ]);
      setBusy(false);
      setOpen(false);
      router.push(`/product/${matched.id}`);
      return;
    }

    const intent = await parseCustomerMessage(text);
    if (intent.budget != null || intent.categoryName != null) {
      const label =
        intent.categoryName && intent.budget != null
          ? `${intent.categoryName} under ৳${intent.budget.toLocaleString()}`
          : (intent.categoryName ?? `products under ৳${intent.budget!.toLocaleString()}`);
      setMessages((prev) => [...prev, { id: nextId(), role: "assistant", text: `Here you go — showing ${label}…` }]);
      setBusy(false);
      goToShop({ categoryName: intent.categoryName, budget: intent.budget });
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

  async function handleReportDecision(messageId: string, query: string, agree: boolean) {
    setMessages((prev) => prev.map((m) => (m.id === messageId ? { ...m, reportPrompt: { query, resolved: true } } : m)));
    if (agree) {
      await AssistantReportService.createReport({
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
