CREATE TABLE `employees` (
	`id` int AUTO_INCREMENT NOT NULL,
	`ibsId` varchar(50) NOT NULL,
	`name` varchar(255) NOT NULL,
	`isAdmin` int NOT NULL DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `employees_id` PRIMARY KEY(`id`),
	CONSTRAINT `employees_ibsId_unique` UNIQUE(`ibsId`)
);
--> statement-breakpoint
CREATE TABLE `shifts` (
	`id` int AUTO_INCREMENT NOT NULL,
	`employeeId` int NOT NULL,
	`saturday` varchar(20) NOT NULL DEFAULT 'OFF',
	`sunday` varchar(20) NOT NULL DEFAULT 'OFF',
	`monday` varchar(20) NOT NULL DEFAULT 'OFF',
	`tuesday` varchar(20) NOT NULL DEFAULT 'OFF',
	`wednesday` varchar(20) NOT NULL DEFAULT 'OFF',
	`thursday` varchar(20) NOT NULL DEFAULT 'OFF',
	`friday` varchar(20) NOT NULL DEFAULT 'OFF',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `shifts_id` PRIMARY KEY(`id`)
);
