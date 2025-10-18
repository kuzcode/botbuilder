import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { botManager } from "./bot-manager";
import { insertBotSchema } from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Get all bots
  app.get("/api/bots", async (req, res) => {
    try {
      const bots = await storage.getAllBots();
      res.json(bots);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Get single bot
  app.get("/api/bots/:id", async (req, res) => {
    try {
      const bot = await storage.getBot(req.params.id);
      if (!bot) {
        return res.status(404).json({ error: "Bot not found" });
      }
      res.json(bot);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Create new bot
  app.post("/api/bots", async (req, res) => {
    try {
      const validatedData = insertBotSchema.parse(req.body);
      const bot = await storage.createBot(validatedData);
      
      // Start bot if it's active
      if (bot.isActive) {
        try {
          await botManager.startBot(bot);
        } catch (error: any) {
          console.error("Failed to start bot:", error.message);
          // Still return the created bot even if starting failed
        }
      }
      
      res.status(201).json(bot);
    } catch (error: any) {
      if (error.name === 'ZodError') {
        return res.status(400).json({ error: "Validation error", details: error.errors });
      }
      res.status(500).json({ error: error.message });
    }
  });

  // Update bot
  app.patch("/api/bots/:id", async (req, res) => {
    try {
      const validatedData = insertBotSchema.partial().parse(req.body);
      const updatedBot = await storage.updateBot(req.params.id, validatedData);
      
      if (!updatedBot) {
        return res.status(404).json({ error: "Bot not found" });
      }

      // Restart bot with new settings if it's active
      if (updatedBot.isActive) {
        try {
          await botManager.restartBot(updatedBot);
        } catch (error: any) {
          console.error("Failed to restart bot:", error.message);
        }
      }
      
      res.json(updatedBot);
    } catch (error: any) {
      if (error.name === 'ZodError') {
        return res.status(400).json({ error: "Validation error", details: error.errors });
      }
      res.status(500).json({ error: error.message });
    }
  });

  // Toggle bot on/off
  app.post("/api/bots/:id/toggle", async (req, res) => {
    try {
      const toggledBot = await storage.toggleBot(req.params.id);
      
      if (!toggledBot) {
        return res.status(404).json({ error: "Bot not found" });
      }

      // Start or stop the bot based on new state
      try {
        if (toggledBot.isActive) {
          await botManager.startBot(toggledBot);
        } else {
          await botManager.stopBot(toggledBot.id);
        }
      } catch (error: any) {
        console.error("Failed to toggle bot:", error.message);
        // Revert the toggle if bot operation failed
        await storage.toggleBot(req.params.id);
        return res.status(500).json({ error: "Failed to toggle bot: " + error.message });
      }
      
      res.json(toggledBot);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Delete bot
  app.delete("/api/bots/:id", async (req, res) => {
    try {
      const bot = await storage.getBot(req.params.id);
      
      if (!bot) {
        return res.status(404).json({ error: "Bot not found" });
      }

      // Stop bot if it's running
      if (bot.isActive || botManager.isRunning(bot.id)) {
        try {
          await botManager.stopBot(bot.id);
        } catch (error: any) {
          console.error("Failed to stop bot before deletion:", error.message);
        }
      }

      const deleted = await storage.deleteBot(req.params.id);
      
      if (!deleted) {
        return res.status(404).json({ error: "Bot not found" });
      }
      
      res.status(204).send();
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Auto-start all active bots on server startup
  const startActiveBots = async () => {
    try {
      const bots = await storage.getAllBots();
      const activeBots = bots.filter(bot => bot.isActive);
      
      console.log(`\n🤖 Starting ${activeBots.length} active bot(s)...`);
      
      for (const bot of activeBots) {
        try {
          await botManager.startBot(bot);
        } catch (error: any) {
          console.error(`Failed to auto-start bot ${bot.name}:`, error.message);
        }
      }
      
      console.log(`✓ Bot manager initialized\n`);
    } catch (error: any) {
      console.error("Failed to auto-start bots:", error.message);
    }
  };

  // Graceful shutdown
  const shutdown = async () => {
    console.log("\n🛑 Shutting down gracefully...");
    await botManager.stopAllBots();
    process.exit(0);
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);

  const httpServer = createServer(app);

  // Start active bots after server is ready
  httpServer.on('listening', () => {
    startActiveBots();
  });

  return httpServer;
}
