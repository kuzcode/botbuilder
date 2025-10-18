import { type Bot, type InsertBot } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Bot operations
  getAllBots(): Promise<Bot[]>;
  getBot(id: string): Promise<Bot | undefined>;
  createBot(bot: InsertBot): Promise<Bot>;
  updateBot(id: string, bot: Partial<InsertBot>): Promise<Bot | undefined>;
  deleteBot(id: string): Promise<boolean>;
  toggleBot(id: string): Promise<Bot | undefined>;
}

export class MemStorage implements IStorage {
  private bots: Map<string, Bot>;

  constructor() {
    this.bots = new Map();
  }

  async getAllBots(): Promise<Bot[]> {
    return Array.from(this.bots.values());
  }

  async getBot(id: string): Promise<Bot | undefined> {
    return this.bots.get(id);
  }

  async createBot(insertBot: InsertBot): Promise<Bot> {
    const id = randomUUID();
    const bot: Bot = { 
      id,
      name: insertBot.name,
      token: insertBot.token,
      description: insertBot.description || null,
      isActive: insertBot.isActive ?? false,
      commands: JSON.stringify(insertBot.commands),
    };
    this.bots.set(id, bot);
    return bot;
  }

  async updateBot(id: string, updateData: Partial<InsertBot>): Promise<Bot | undefined> {
    const bot = this.bots.get(id);
    if (!bot) return undefined;

    const updatedBot: Bot = { 
      ...bot, 
      ...updateData,
      commands: updateData.commands !== undefined
        ? JSON.stringify(updateData.commands)
        : bot.commands,
    };
    this.bots.set(id, updatedBot);
    return updatedBot;
  }

  async deleteBot(id: string): Promise<boolean> {
    return this.bots.delete(id);
  }

  async toggleBot(id: string): Promise<Bot | undefined> {
    const bot = this.bots.get(id);
    if (!bot) return undefined;

    const updatedBot: Bot = { 
      ...bot, 
      isActive: !bot.isActive 
    };
    this.bots.set(id, updatedBot);
    return updatedBot;
  }
}

export const storage = new MemStorage();
