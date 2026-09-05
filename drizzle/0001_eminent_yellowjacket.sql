CREATE TABLE `planningNotes` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`content` text NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `planningNotes_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `savedTrips` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`title` varchar(160) NOT NULL,
	`destination` varchar(160) NOT NULL,
	`startDate` date,
	`endDate` date,
	`status` enum('dreaming','researching','booked','completed') NOT NULL DEFAULT 'dreaming',
	`notes` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `savedTrips_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `planningNotes` ADD CONSTRAINT `planningNotes_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `savedTrips` ADD CONSTRAINT `savedTrips_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX `planningNotes_userId_idx` ON `planningNotes` (`userId`);--> statement-breakpoint
CREATE INDEX `savedTrips_userId_idx` ON `savedTrips` (`userId`);