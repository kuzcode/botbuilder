import { pgTable, text, varchar, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const bots = pgTable("bots", {
  id: varchar("id").primaryKey(),
  name: text("name").notNull(),
  token: text("token").notNull(),
  description: text("description"),
  isActive: boolean("is_active").notNull().default(false),
  commands: text("commands").notNull().default("[]"),
});

const commandSchema = z.object({
  command: z.string().min(1, "Command cannot be empty"),
  response: z.string().min(1, "Response cannot be empty"),
});

export const insertBotSchema = createInsertSchema(bots).omit({
  id: true,
}).extend({
  commands: z.array(commandSchema).default([]),
});

export type InsertBot = z.infer<typeof insertBotSchema>;
export type BotCommand = z.infer<typeof commandSchema>;

// Custom type for Bot that properly handles JSON commands
export type Bot = Omit<typeof bots.$inferSelect, 'commands'> & {
  commands: string; // JSON string of BotCommand[]
};
