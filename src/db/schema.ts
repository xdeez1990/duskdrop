import {
  integer,
  sqliteTable,
  text,
} from "drizzle-orm/sqlite-core";

export const snippets = sqliteTable("snippets", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  slug: text("slug").notNull().unique(),
  title: text("title"),
  content: text("content").notNull(),
  language: text("language").notNull().default("plaintext"),
  author: text("author"),
  ttlLabel: text("ttl_label").notNull().default("1d"),
  isUnlisted: integer("is_unlisted", { mode: "boolean" }).notNull().default(false),
  burnAfterRead: integer("burn_after_read", { mode: "boolean" }).notNull().default(false),
  burned: integer("burned", { mode: "boolean" }).notNull().default(false),
  password: text("password"),
  deleteToken: text("delete_token").unique(),
  editToken: text("edit_token").unique(),                          // ← добавлено
  editTokenExpiresAt: integer("edit_token_expires_at"),            // ← добавлено
  views: integer("views").notNull().default(0),
  createdAt: integer("created_at").notNull(),                      // ← убран mode: "timestamp"
  expiresAt: integer("expires_at").notNull(),                      // ← убран mode: "timestamp"
});

export type Snippet = typeof snippets.$inferSelect;
export type NewSnippet = typeof snippets.$inferInsert;