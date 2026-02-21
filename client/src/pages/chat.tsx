import { useState, useRef, useEffect, useCallback, useMemo } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useParams, useLocation } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Send, Bot, User, Sparkles, Zap, TrendingUp, Shield } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { marked } from "marked";
import DOMPurify from "dompurify";
import type { Conversation, Message } from "@shared/schema";

marked.setOptions({
  breaks: true,
  gfm: true,
});

function MarkdownContent({ content }: { content: string }) {
  const html = useMemo(() => {
    const rawHtml = marked.parse(content, { async: false }) as string;
    return DOMPurify.sanitize(rawHtml);
  }, [content]);

  return (
    <div
      className="text-sm leading-relaxed prose prose-sm dark:prose-invert max-w-none prose-headings:mt-3 prose-headings:mb-1 prose-p:my-1 prose-li:my-0 prose-code:bg-muted prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded prose-code:text-xs prose-code:font-mono prose-pre:bg-muted prose-pre:rounded-md"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

function MessageBubble({ message }: { message: Message }) {
  const isUser = message.role === "user";

  return (
    <div className={`flex gap-3 ${isUser ? "flex-row-reverse" : ""}`} data-testid={`message-${message.id}`}>
      <div className={`w-7 h-7 rounded-md flex items-center justify-center shrink-0 ${
        isUser ? "bg-secondary" : "bg-primary/10"
      }`}>
        {isUser ? (
          <User className="w-3.5 h-3.5 text-secondary-foreground" />
        ) : (
          <Bot className="w-3.5 h-3.5 text-primary" />
        )}
      </div>
      <div className={`max-w-[80%] rounded-lg px-4 py-3 ${
        isUser
          ? "bg-primary text-primary-foreground"
          : "bg-card border border-border"
      }`}>
        {isUser ? (
          <p className="text-sm">{message.content}</p>
        ) : (
          <MarkdownContent content={message.content} />
        )}
      </div>
    </div>
  );
}

function StreamingMessage({ content }: { content: string }) {
  return (
    <div className="flex gap-3" data-testid="message-streaming">
      <div className="w-7 h-7 rounded-md bg-primary/10 flex items-center justify-center shrink-0">
        <Bot className="w-3.5 h-3.5 text-primary" />
      </div>
      <div className="max-w-[80%] rounded-lg px-4 py-3 bg-card border border-border">
        {content ? (
          <MarkdownContent content={content} />
        ) : (
          <div className="flex items-center gap-1.5">
            <div className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
            <div className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" style={{ animationDelay: "0.2s" }} />
            <div className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" style={{ animationDelay: "0.4s" }} />
          </div>
        )}
      </div>
    </div>
  );
}

const suggestedPrompts = [
  { icon: TrendingUp, text: "What are the top yield opportunities on Base right now?" },
  { icon: Zap, text: "Explain how Aerodrome Finance works on Base" },
  { icon: Shield, text: "What are the risks of providing liquidity on Base DEXs?" },
  { icon: Sparkles, text: "Compare the top lending protocols on Base" },
];

export default function Chat() {
  const params = useParams<{ id: string }>();
  const [, navigate] = useLocation();
  const [input, setInput] = useState("");
  const [streamingContent, setStreamingContent] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const conversationId = params.id ? parseInt(params.id) : null;

  const { data: conversationData, isLoading: loadingConversation } = useQuery<{
    id: number;
    title: string;
    messages: Message[];
  }>({
    queryKey: ["/api/conversations", conversationId],
    enabled: !!conversationId,
  });

  const messages = conversationData?.messages || [];

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, streamingContent]);

  const sendMessage = useCallback(async (content: string) => {
    if (!content.trim() || isStreaming) return;

    let chatId = conversationId;

    if (!chatId) {
      const res = await apiRequest("POST", "/api/conversations", {
        title: content.substring(0, 50),
      });
      const conv: Conversation = await res.json();
      chatId = conv.id;
      queryClient.invalidateQueries({ queryKey: ["/api/conversations"] });
      navigate(`/chat/${chatId}`);
    }

    setInput("");
    setIsStreaming(true);
    setStreamingContent("");

    queryClient.setQueryData(
      ["/api/conversations", chatId],
      (old: any) => {
        if (!old) return { id: chatId, title: content.substring(0, 50), messages: [{ id: Date.now(), role: "user", content, conversationId: chatId, createdAt: new Date().toISOString() }] };
        return {
          ...old,
          messages: [...(old.messages || []), { id: Date.now(), role: "user", content, conversationId: chatId, createdAt: new Date().toISOString() }],
        };
      }
    );

    try {
      const response = await fetch(`/api/conversations/${chatId}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content }),
      });

      if (!response.ok) throw new Error("Failed to send message");

      const reader = response.body?.getReader();
      if (!reader) throw new Error("No response body");

      const decoder = new TextDecoder();
      let fullResponse = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const text = decoder.decode(value, { stream: true });
        const lines = text.split("\n");

        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          try {
            const data = JSON.parse(line.slice(6));
            if (data.content) {
              fullResponse += data.content;
              setStreamingContent(fullResponse);
            }
            if (data.done) {
              setIsStreaming(false);
              setStreamingContent("");
              queryClient.invalidateQueries({ queryKey: ["/api/conversations", chatId] });
            }
            if (data.error) {
              setIsStreaming(false);
              setStreamingContent("");
            }
          } catch {}
        }
      }
    } catch (error) {
      setIsStreaming(false);
      setStreamingContent("");
    }
  }, [conversationId, isStreaming, navigate]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  };

  const showWelcome = !conversationId && messages.length === 0;

  return (
    <div className="flex flex-col h-full">
      {showWelcome ? (
        <div className="flex-1 flex flex-col items-center justify-center p-6 max-w-2xl mx-auto w-full">
          <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
            <Bot className="w-7 h-7 text-primary" />
          </div>
          <h2 className="text-xl font-bold tracking-tight text-center" data-testid="text-welcome-title">
            Base DeFi Agent
          </h2>
          <p className="text-sm text-muted-foreground text-center mt-2 max-w-md">
            Your AI-powered assistant for navigating DeFi on the Base blockchain.
            Ask about protocols, yields, strategies, and more.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-8 w-full">
            {suggestedPrompts.map((prompt, i) => (
              <button
                key={i}
                onClick={() => sendMessage(prompt.text)}
                className="flex items-start gap-3 p-4 rounded-md border border-border text-left hover-elevate cursor-pointer"
                data-testid={`button-suggestion-${i}`}
              >
                <prompt.icon className="w-4 h-4 text-primary mt-0.5 shrink-0" />
                <span className="text-xs text-muted-foreground">{prompt.text}</span>
              </button>
            ))}
          </div>
        </div>
      ) : (
        <ScrollArea className="flex-1 p-6" ref={scrollRef}>
          <div className="max-w-3xl mx-auto space-y-4 pb-4">
            {loadingConversation ? (
              <div className="space-y-4">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className={`flex gap-3 ${i % 2 === 0 ? "flex-row-reverse" : ""}`}>
                    <Skeleton className="w-7 h-7 rounded-md shrink-0" />
                    <Skeleton className="h-16 w-3/4 rounded-lg" />
                  </div>
                ))}
              </div>
            ) : (
              messages.map((msg) => (
                <MessageBubble key={msg.id} message={msg} />
              ))
            )}
            {isStreaming && <StreamingMessage content={streamingContent} />}
          </div>
        </ScrollArea>
      )}

      <div className="border-t border-border p-4">
        <div className="max-w-3xl mx-auto flex gap-2">
          <Textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask about Base DeFi protocols, yields, strategies..."
            className="resize-none min-h-[44px] max-h-[120px]"
            rows={1}
            disabled={isStreaming}
            data-testid="input-chat-message"
          />
          <Button
            size="icon"
            onClick={() => sendMessage(input)}
            disabled={!input.trim() || isStreaming}
            data-testid="button-send-message"
          >
            <Send className="w-4 h-4" />
          </Button>
        </div>
        <p className="text-[10px] text-muted-foreground text-center mt-2">
          Powered by AI. Responses are for informational purposes only - not financial advice.
        </p>
      </div>
    </div>
  );
}
