import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Pencil, Trash2, Power, PowerOff } from "lucide-react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DeleteConfirmDialog } from "@/components/delete-confirm-dialog";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Bot } from "@shared/schema";

interface BotCardProps {
  bot: Bot;
  onEdit: (bot: Bot) => void;
}

export function BotCard({ bot, onEdit }: BotCardProps) {
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const { toast } = useToast();

  const toggleMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("POST", `/api/bots/${bot.id}/toggle`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/bots"] });
      toast({
        title: bot.isActive ? "Бот остановлен" : "Бот запущен",
        description: bot.isActive 
          ? `Бот "${bot.name}" успешно остановлен`
          : `Бот "${bot.name}" успешно запущен`,
      });
    },
    onError: () => {
      toast({
        title: "Ошибка",
        description: "Не удалось изменить статус бота",
        variant: "destructive",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("DELETE", `/api/bots/${bot.id}`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/bots"] });
      toast({
        title: "Бот удален",
        description: `Бот "${bot.name}" успешно удален`,
      });
      setDeleteDialogOpen(false);
    },
    onError: () => {
      toast({
        title: "Ошибка",
        description: "Не удалось удалить бота",
        variant: "destructive",
      });
    },
  });

  const commands = JSON.parse(bot.commands || "[]");
  const commandCount = commands.length;

  return (
    <>
      <Card 
        className="relative transition-all hover:shadow-lg"
        data-testid={`card-bot-${bot.id}`}
      >
        <CardHeader className="space-y-3">
          <div className="flex items-start justify-between gap-2">
            <div className="flex-1 min-w-0">
              <CardTitle className="truncate" data-testid={`text-bot-name-${bot.id}`}>
                {bot.name}
              </CardTitle>
              <CardDescription className="mt-1 font-mono text-xs truncate" data-testid={`text-bot-id-${bot.id}`}>
                ID: {bot.id}
              </CardDescription>
            </div>
            <Badge
              variant={bot.isActive ? "default" : "secondary"}
              className="shrink-0"
              data-testid={`badge-status-${bot.id}`}
            >
              <span className={`mr-2 h-2 w-2 rounded-full ${bot.isActive ? 'bg-green-500' : 'bg-gray-400'}`} />
              {bot.isActive ? "Активен" : "Остановлен"}
            </Badge>
          </div>
        </CardHeader>

        <CardContent className="space-y-3">
          {bot.description && (
            <p className="text-sm text-muted-foreground line-clamp-2" data-testid={`text-bot-description-${bot.id}`}>
              {bot.description}
            </p>
          )}
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span data-testid={`text-commands-count-${bot.id}`}>
              {commandCount} {commandCount === 1 ? 'команда' : commandCount > 1 && commandCount < 5 ? 'команды' : 'команд'}
            </span>
          </div>
        </CardContent>

        <CardFooter className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onEdit(bot)}
            className="flex-1 gap-2"
            data-testid={`button-edit-${bot.id}`}
          >
            <Pencil className="h-4 w-4" />
            Редактировать
          </Button>
          <Button
            variant={bot.isActive ? "secondary" : "default"}
            size="sm"
            onClick={() => toggleMutation.mutate()}
            disabled={toggleMutation.isPending}
            className="gap-2"
            data-testid={`button-toggle-${bot.id}`}
          >
            {bot.isActive ? (
              <>
                <PowerOff className="h-4 w-4" />
                Стоп
              </>
            ) : (
              <>
                <Power className="h-4 w-4" />
                Старт
              </>
            )}
          </Button>
          <Button
            variant="destructive"
            size="icon"
            onClick={() => setDeleteDialogOpen(true)}
            data-testid={`button-delete-${bot.id}`}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </CardFooter>
      </Card>

      <DeleteConfirmDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        onConfirm={() => deleteMutation.mutate()}
        botName={bot.name}
        isDeleting={deleteMutation.isPending}
      />
    </>
  );
}
