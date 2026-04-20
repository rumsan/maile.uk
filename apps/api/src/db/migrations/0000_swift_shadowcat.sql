CREATE TABLE `emails` (
	`id` text PRIMARY KEY NOT NULL,
	`inbox` text NOT NULL,
	`from_address` text NOT NULL,
	`to_address` text NOT NULL,
	`subject` text DEFAULT '' NOT NULL,
	`received_at` integer NOT NULL,
	`size` integer DEFAULT 0 NOT NULL,
	`read` integer DEFAULT false NOT NULL,
	`r2_key` text NOT NULL,
	`html_url` text,
	`text_url` text
);
--> statement-breakpoint
CREATE INDEX `emails_inbox_idx` ON `emails` (`inbox`);--> statement-breakpoint
CREATE INDEX `emails_recv_idx` ON `emails` (`received_at`);--> statement-breakpoint
CREATE TABLE `inbox_settings` (
	`inbox` text PRIMARY KEY NOT NULL,
	`password_hash` text,
	`password_expires_at` integer,
	`inbox_expiry_at` integer
);
--> statement-breakpoint
CREATE TABLE `remote_webhooks` (
	`id` text PRIMARY KEY NOT NULL,
	`inbox` text NOT NULL,
	`url` text NOT NULL,
	`label` text,
	`enabled` integer DEFAULT true NOT NULL,
	`created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `remote_webhooks_inbox_idx` ON `remote_webhooks` (`inbox`);--> statement-breakpoint
CREATE TABLE `settings` (
	`key` text PRIMARY KEY NOT NULL,
	`value` text NOT NULL,
	`updated_at` integer NOT NULL
);
