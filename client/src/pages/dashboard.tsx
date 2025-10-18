import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Plus, Bot as BotIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BotCard } from "@/components/bot-card";
import { AddBotDialog } from "@/components/add-bot-dialog";
import { ThemeToggle } from "@/components/theme-toggle";
import type { Bot } from "@shared/schema";

export default function Dashboard() {
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [editingBot, setEditingBot] = useState<Bot | null>(null);

  const { data: bots = [], isLoading } = useQuery<Bot[]>({
    queryKey: ["/api/bots"],
  });

  const handleEdit = (bot: Bot) => {
    setEditingBot(bot);
    setAddDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setAddDialogOpen(false);
    setEditingBot(null);
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto flex h-16 items-center justify-between px-6">
          <div className="flex items-center gap-3">
            <BotIcon className="h-6 w-6 text-primary" />
            <h1 className="text-xl font-bold" data-testid="text-app-title">
              Telegram Bot Manager
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <Button
              onClick={() => setAddDialogOpen(true)}
              data-testid="button-add-bot"
              className="gap-2"
            >
              <Plus className="h-4 w-4" />
              Добавить бота
            </Button>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="container mx-auto px-6 py-8">
        <div className="mb-8">
          <h2 className="text-2xl font-semibold mb-2" data-testid="text-section-title">
            Ваши боты
          </h2>
          <p className="text-muted-foreground">
            {bots.length > 0 ? (
              <span data-testid="text-bot-count">
                Всего ботов: {bots.length}
              </span>
            ) : (
              "Добавьте своего первого бота для начала работы"
            )}
          </p>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-64 animate-pulse rounded-lg bg-card border border-card-border"
                data-testid={`skeleton-bot-${i}`}
              />
            ))}
          </div>
        ) : bots.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20" data-testid="empty-state">
            <div className="mb-6 rounded-full bg-muted p-6">
              <BotIcon className="h-16 w-16 text-muted-foreground/50" />
            </div>
            <h3 className="mb-2 text-xl font-semibold">Нет ботов</h3>
            <p className="mb-6 text-center text-muted-foreground max-w-md">
              Начните с создания вашего первого Telegram бота. Добавьте токен бота и настройте команды.
            </p>
            <Button
              onClick={() => setAddDialogOpen(true)}
              size="lg"
              className="gap-2"
              data-testid="button-add-first-bot"
            >
              <Plus className="h-5 w-5" />
              Добавить первого бота
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {bots.map((bot) => (
              <BotCard
                key={bot.id}
                bot={bot}
                onEdit={handleEdit}
              />
            ))}
          </div>
        )}
      </main>

      <AddBotDialog
        open={addDialogOpen}
        onOpenChange={handleCloseDialog}
        editingBot={editingBot}
      />
    </div>
  );
}
