CREATE TABLE `snippets` (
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
	`created_at` real NOT NULL,
	`expires_at` real NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `snippets_slug_unique` ON `snippets` (`slug`);--> statement-breakpoint
CREATE UNIQUE INDEX `snippets_delete_token_unique` ON `snippets` (`delete_token`);