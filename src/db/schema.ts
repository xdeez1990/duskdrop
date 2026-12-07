import {
  boolean,
  index,
  integer,
  pgTable,
  serial,
  text,
  timestamp,
} from "drizzle-orm/pg-core";

export const snippets = pgTable(
  "snippets",
  {
    id: serial("id").primaryKey(),
    slug: text("slug").notNull().unique(),
    title: text("title"),
    content: text("content").notNull(),
    language: text("language").notNull().default("plaintext"),
    author: text("author"),
    ttlLabel: text("ttl_label").notNull().default("1d"),
    isUnlisted: boolean("is_unlisted").notNull().default(false),
    burnAfterRead: boolean("burn_after_read").notNull().default(false),
    burned: boolean("burned").notNull().default(false),
    views: integer("views").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  },
  (table) => [
    index("snippets_slug_idx").on(table.slug),
    index("snippets_expires_at_idx").on(table.expiresAt),
  ]
);

export type Snippet = typeof snippets.$inferSelect;
export type NewSnippet = typeof snippets.$inferInsert;
