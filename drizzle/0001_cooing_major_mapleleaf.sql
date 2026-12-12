PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_snippets` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`slug` text NOT NULL,
	`title` text,
	`content` text NOT NULL,
	`language` text DEFAULT 'plaintext' NOT NULL,
	`author` text,
	`ttl_label` text DEFAULT '1d' NOT NULL,
	`is_unlisted` integer DEFAULT false NOT NULL,
	`burn_after_read` integer DEFAULT false NOT NULL,
	`burned` integer DEFAULT false NOT NULL,
	`password` text,
	`delete_token` text,
	`views` integer DEFAULT 0 NOT NULL,
	`created_at` integer NOT NULL,
	`expires_at` integer NOT NULL
);
--> statement-breakpoint
INSERT INTO `__new_snippets`("id", "slug", "title", "content", "language", "author", "ttl_label", "is_unlisted", "burn_after_read", "burned", "password", "delete_token", "views", "created_at", "expires_at") SELECT "id", "slug", "title", "content", "language", "author", "ttl_label", "is_unlisted", "burn_after_read", "burned", "password", "delete_token", "views", "created_at", "expires_at" FROM `snippets`;--> statement-breakpoint
DROP TABLE `snippets`;--> statement-breakpoint
ALTER TABLE `__new_snippets` RENAME TO `snippets`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
CREATE UNIQUE INDEX `snippets_slug_unique` ON `snippets` (`slug`);--> statement-breakpoint
CREATE UNIQUE INDEX `snippets_delete_token_unique` ON `snippets` (`delete_token`);