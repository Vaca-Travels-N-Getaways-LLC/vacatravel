CREATE TABLE `newsletterSignups` (
	`id` int AUTO_INCREMENT NOT NULL,
	`email` varchar(254) NOT NULL,
	`consentedAt` bigint unsigned NOT NULL,
	`consentVersion` varchar(32) NOT NULL,
	`consentText` text NOT NULL,
	`source` varchar(64) NOT NULL,
	CONSTRAINT `newsletterSignups_id` PRIMARY KEY(`id`),
	CONSTRAINT `newsletterSignups_email_unique` UNIQUE(`email`)
);
