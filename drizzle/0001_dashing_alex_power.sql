CREATE TABLE `productPrices` (
	`id` int AUTO_INCREMENT NOT NULL,
	`productId` int NOT NULL,
	`platform` varchar(50) NOT NULL,
	`price` int NOT NULL,
	`originalPrice` int,
	`discount` int,
	`inStock` int DEFAULT 1,
	`url` varchar(1024) NOT NULL,
	`lastUpdated` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `productPrices_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `products` (
	`id` int AUTO_INCREMENT NOT NULL,
	`title` varchar(500) NOT NULL,
	`description` text,
	`imageUrl` varchar(1024),
	`category` varchar(100),
	`brand` varchar(100),
	`averageRating` int DEFAULT 0,
	`reviewCount` int DEFAULT 0,
	`popularity` int DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `products_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `searchHistory` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`query` varchar(500) NOT NULL,
	`resultCount` int DEFAULT 0,
	`searchedAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `searchHistory_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `trendingSearches` (
	`id` int AUTO_INCREMENT NOT NULL,
	`query` varchar(500) NOT NULL,
	`searchCount` int DEFAULT 1,
	`lastUpdated` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `trendingSearches_id` PRIMARY KEY(`id`)
);
