CREATE TABLE `files_table` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`filename` text NOT NULL,
	`path` text NOT NULL,
	`code` text NOT NULL,
	`download_url` text NOT NULL,
	`views` integer DEFAULT 0,
	`downloads` integer DEFAULT 0,
	`expires_at` text NOT NULL,
	`expires_at_ms` integer NOT NULL
);
