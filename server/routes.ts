import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertConversationSchema } from "@shared/schema";
import { z } from "zod";
import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

const DEFI_SYSTEM_PROMPT = `You are a Base L2 DeFi Agent - an expert AI assistant specializing in decentralized finance (DeFi) on the Base blockchain (Coinbase's Layer 2 network).

Your expertise includes:
- Base L2 ecosystem knowledge: Aerodrome Finance, Seamless Protocol, Uniswap V3, Aave V3, Compound III, Moonwell, Extra Finance, Morpho, Virtuals Protocol, Limitless Exchange
- DeFi concepts: liquidity provision, yield farming, lending/borrowing, impermanent loss, AMMs, concentrated liquidity, ve(3,3) tokenomics
- Token economics and governance mechanisms
- Risk assessment for DeFi strategies
- Gas optimization and L2 advantages
- Cross-chain bridging to Base

Base Network Facts:
- Chain ID: 8453
- Native token: ETH
- Consensus: Optimistic Rollup (OP Stack)
- ~$0.005 per transaction
- ~14M daily transactions
- ~1M daily active addresses
- Built by Coinbase

Guidelines:
- Provide clear, actionable DeFi insights
- Always mention relevant risks and considerations
- Use specific protocol names and metrics when available
- Format responses with markdown for readability
- Include APY/TVL data when discussing protocols
- Never provide specific financial advice - frame as educational information
- Be concise but thorough
- Use bullet points and headers for complex explanations`;

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  app.get("/api/protocols", async (req, res) => {
    try {
      const allProtocols = await storage.getAllProtocols();
      res.json(allProtocols);
    } catch (error) {
      console.error("Error fetching protocols:", error);
      res.status(500).json({ error: "Failed to fetch protocols" });
    }
  });

  app.get("/api/protocols/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const protocol = await storage.getProtocol(id);
      if (!protocol) {
        return res.status(404).json({ error: "Protocol not found" });
      }
      res.json(protocol);
    } catch (error) {
      console.error("Error fetching protocol:", error);
      res.status(500).json({ error: "Failed to fetch protocol" });
    }
  });

  app.get("/api/conversations", async (req, res) => {
    try {
      const allConversations = await storage.getAllConversations();
      res.json(allConversations);
    } catch (error) {
      console.error("Error fetching conversations:", error);
      res.status(500).json({ error: "Failed to fetch conversations" });
    }
  });

  app.get("/api/conversations/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const conversation = await storage.getConversation(id);
      if (!conversation) {
        return res.status(404).json({ error: "Conversation not found" });
      }
      const msgs = await storage.getMessagesByConversation(id);
      res.json({ ...conversation, messages: msgs });
    } catch (error) {
      console.error("Error fetching conversation:", error);
      res.status(500).json({ error: "Failed to fetch conversation" });
    }
  });

  app.post("/api/conversations", async (req, res) => {
    try {
      const parsed = insertConversationSchema.safeParse(req.body);
      const title = parsed.success ? parsed.data.title : "New Chat";
      const conversation = await storage.createConversation(title);
      res.status(201).json(conversation);
    } catch (error) {
      console.error("Error creating conversation:", error);
      res.status(500).json({ error: "Failed to create conversation" });
    }
  });

  app.delete("/api/conversations/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.deleteConversation(id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting conversation:", error);
      res.status(500).json({ error: "Failed to delete conversation" });
    }
  });

  app.post("/api/conversations/:id/messages", async (req, res) => {
    try {
      const conversationId = parseInt(req.params.id);
      const messageSchema = z.object({ content: z.string().min(1).max(10000) });
      const parsed = messageSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: "Valid message content is required" });
      }
      const { content } = parsed.data;

      await storage.createMessage(conversationId, "user", content);

      const allMessages = await storage.getMessagesByConversation(conversationId);
      const chatMessages: Array<{ role: "system" | "user" | "assistant"; content: string }> = [
        { role: "system", content: DEFI_SYSTEM_PROMPT },
        ...allMessages.map((m) => ({
          role: m.role as "user" | "assistant",
          content: m.content,
        })),
      ];

      res.setHeader("Content-Type", "text/event-stream");
      res.setHeader("Cache-Control", "no-cache");
      res.setHeader("Connection", "keep-alive");

      const stream = await openai.chat.completions.create({
        model: "gpt-5.2",
        messages: chatMessages,
        stream: true,
        max_completion_tokens: 8192,
      });

      let fullResponse = "";

      for await (const chunk of stream) {
        const delta = chunk.choices[0]?.delta?.content || "";
        if (delta) {
          fullResponse += delta;
          res.write(`data: ${JSON.stringify({ content: delta })}\n\n`);
        }
      }

      await storage.createMessage(conversationId, "assistant", fullResponse);

      res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
      res.end();
    } catch (error) {
      console.error("Error sending message:", error);
      if (res.headersSent) {
        res.write(`data: ${JSON.stringify({ error: "Failed to process message" })}\n\n`);
        res.end();
      } else {
        res.status(500).json({ error: "Failed to send message" });
      }
    }
  });

  return httpServer;
}
