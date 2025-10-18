import { Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import type { BotCommand } from "@shared/schema";

interface CommandEditorProps {
  value: BotCommand[];
  onChange: (commands: BotCommand[]) => void;
}

export function CommandEditor({ value, onChange }: CommandEditorProps) {
  const addCommand = () => {
    onChange([...value, { command: "", response: "" }]);
  };

  const removeCommand = (index: number) => {
    onChange(value.filter((_, i) => i !== index));
  };

  const updateCommand = (index: number, field: keyof BotCommand, val: string) => {
    const newCommands = [...value];
    newCommands[index] = { ...newCommands[index], [field]: val };
    onChange(newCommands);
  };

  return (
    <div className="space-y-3">
      {value.length === 0 ? (
        <Card className="p-6 text-center text-muted-foreground">
          <p className="mb-4">Команды не добавлены</p>
          <Button
            type="button"
            variant="outline"
            onClick={addCommand}
            className="gap-2"
            data-testid="button-add-first-command"
          >
            <Plus className="h-4 w-4" />
            Добавить первую команду
          </Button>
        </Card>
      ) : (
        <>
          {value.map((cmd, index) => (
            <Card key={index} className="p-4" data-testid={`command-item-${index}`}>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Команда #{index + 1}</span>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => removeCommand(index)}
                    data-testid={`button-remove-command-${index}`}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Команда</label>
                    <Input
                      placeholder="/start"
                      value={cmd.command}
                      onChange={(e) => updateCommand(index, "command", e.target.value)}
                      className="font-mono"
                      data-testid={`input-command-${index}`}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Ответ</label>
                    <Input
                      placeholder="Привет! Я бот."
                      value={cmd.response}
                      onChange={(e) => updateCommand(index, "response", e.target.value)}
                      data-testid={`input-response-${index}`}
                    />
                  </div>
                </div>
              </div>
            </Card>
          ))}
          <Button
            type="button"
            variant="outline"
            onClick={addCommand}
            className="w-full gap-2"
            data-testid="button-add-command"
          >
            <Plus className="h-4 w-4" />
            Добавить команду
          </Button>
        </>
      )}
    </div>
  );
}
