import TelegramBot from "node-telegram-bot-api";
import type { Bot, BotCommand } from "@shared/schema";

class BotManager {
  private activeBots: Map<string, TelegramBot> = new Map();

  async startBot(bot: Bot): Promise<void> {
    if (this.activeBots.has(bot.id)) {
      console.log(`Bot ${bot.id} is already running`);
      return;
    }

    try {
      const telegramBot = new TelegramBot(bot.token, { polling: true });

      // Parse commands from JSON string
      const commands: BotCommand[] = JSON.parse(bot.commands || "[]");

      // Register all commands
      if (commands.length > 0) {
        commands.forEach((cmd) => {
          if (cmd.command && cmd.response) {
            const commandPattern = cmd.command.startsWith('/') 
              ? cmd.command 
              : `/${cmd.command}`;
            
            telegramBot.onText(new RegExp(`^${commandPattern}$`), (msg) => {
              const chatId = msg.chat.id;
              telegramBot.sendMessage(chatId, cmd.response);
            });
          }
        });

        console.log(`Bot ${bot.name} started with ${commands.length} commands`);
      } else {
        // If no commands, at least respond to /start
        telegramBot.onText(/\/start/, (msg) => {
          const chatId = msg.chat.id;
          telegramBot.sendMessage(
            chatId, 
            `Привет! Я ${bot.name}. У меня пока нет настроенных команд.`
          );
        });

        console.log(`Bot ${bot.name} started with default /start command`);
      }

      // Handle any message (for logging/debugging)
      telegramBot.on('message', (msg) => {
        console.log(`[${bot.name}] Received message: ${msg.text} from ${msg.from?.username || msg.from?.id}`);
      });

      // Error handling
      telegramBot.on('polling_error', (error) => {
        console.error(`[${bot.name}] Polling error:`, error.message);
      });

      this.activeBots.set(bot.id, telegramBot);
      console.log(`✓ Bot ${bot.name} (${bot.id}) started successfully`);
    } catch (error: any) {
      console.error(`Failed to start bot ${bot.name}:`, error.message);
      throw error;
    }
  }

  async stopBot(botId: string): Promise<void> {
    const telegramBot = this.activeBots.get(botId);
    if (!telegramBot) {
      console.log(`Bot ${botId} is not running`);
      return;
    }

    try {
      await telegramBot.stopPolling();
      this.activeBots.delete(botId);
      console.log(`✓ Bot ${botId} stopped successfully`);
    } catch (error: any) {
      console.error(`Failed to stop bot ${botId}:`, error.message);
      throw error;
    }
  }

  async restartBot(bot: Bot): Promise<void> {
    await this.stopBot(bot.id);
    if (bot.isActive) {
      await this.startBot(bot);
    }
  }

  isRunning(botId: string): boolean {
    return this.activeBots.has(botId);
  }

  async stopAllBots(): Promise<void> {
    const stopPromises = Array.from(this.activeBots.keys()).map(botId => 
      this.stopBot(botId)
    );
    await Promise.all(stopPromises);
    console.log('All bots stopped');
  }
}

export const botManager = new BotManager();
