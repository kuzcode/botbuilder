import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { insertBotSchema, type InsertBot, type Bot } from "@shared/schema";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { CommandEditor } from "@/components/command-editor";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface AddBotDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingBot?: Bot | null;
}

export function AddBotDialog({ open, onOpenChange, editingBot }: AddBotDialogProps) {
  const { toast } = useToast();
  const isEditing = !!editingBot;

  const form = useForm<InsertBot>({
    resolver: zodResolver(insertBotSchema),
    defaultValues: {
      name: "",
      token: "",
      description: "",
      isActive: false,
      commands: [],
    },
  });

  useEffect(() => {
    if (editingBot) {
      const commands = JSON.parse(editingBot.commands || "[]");
      
      form.reset({
        name: editingBot.name,
        token: editingBot.token,
        description: editingBot.description || "",
        isActive: editingBot.isActive,
        commands: commands,
      });
    } else {
      form.reset({
        name: "",
        token: "",
        description: "",
        isActive: false,
        commands: [],
      });
    }
  }, [editingBot, form, open]);

  const createMutation = useMutation({
    mutationFn: async (data: InsertBot) => {
      if (isEditing) {
        return await apiRequest("PATCH", `/api/bots/${editingBot.id}`, data);
      } else {
        return await apiRequest("POST", "/api/bots", data);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/bots"] });
      toast({
        title: isEditing ? "Бот обновлен" : "Бот добавлен",
        description: isEditing 
          ? "Настройки бота успешно обновлены"
          : "Новый бот успешно добавлен в систему",
      });
      onOpenChange(false);
      form.reset();
    },
    onError: (error: any) => {
      toast({
        title: "Ошибка",
        description: error.message || "Не удалось сохранить бота",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: InsertBot) => {
    createMutation.mutate(data);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle data-testid="text-dialog-title">
            {isEditing ? "Редактировать бота" : "Добавить нового бота"}
          </DialogTitle>
          <DialogDescription>
            {isEditing 
              ? "Измените настройки и команды вашего Telegram бота"
              : "Введите токен и настройте команды для вашего Telegram бота"}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Название бота</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Мой бот"
                      {...field}
                      data-testid="input-bot-name"
                    />
                  </FormControl>
                  <FormDescription>
                    Удобное название для идентификации бота
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="token"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Токен бота</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="123456:ABC-DEF1234ghIkl-zyx57W2v1u123ew11"
                      className="font-mono text-sm"
                      {...field}
                      data-testid="input-bot-token"
                    />
                  </FormControl>
                  <FormDescription>
                    Получите токен от @BotFather в Telegram
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Описание (необязательно)</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Описание функций бота..."
                      className="resize-none"
                      rows={3}
                      {...field}
                      value={field.value || ""}
                      data-testid="input-bot-description"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="commands"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Команды</FormLabel>
                  <FormControl>
                    <CommandEditor
                      value={field.value}
                      onChange={field.onChange}
                    />
                  </FormControl>
                  <FormDescription>
                    Добавьте команды и ответы на них
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                data-testid="button-cancel"
              >
                Отмена
              </Button>
              <Button
                type="submit"
                disabled={createMutation.isPending}
                data-testid="button-save"
              >
                {createMutation.isPending 
                  ? "Сохранение..." 
                  : isEditing ? "Сохранить" : "Добавить бота"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
