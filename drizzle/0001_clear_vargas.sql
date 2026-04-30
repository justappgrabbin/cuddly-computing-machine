CREATE TABLE `apps` (
	`id` int AUTO_INCREMENT NOT NULL,
	`appId` varchar(128) NOT NULL,
	`appName` varchar(255) NOT NULL,
	`description` text,
	`creatorUserId` int NOT NULL,
	`ownerUserId` int,
	`sourceScaffoldingId` int,
	`tailoredForUserId` int,
	`awarenessSignature` json,
	`appCode` text,
	`appCodeS3Key` varchar(512),
	`activeGates` json,
	`activeCircuits` json,
	`version` varchar(32) DEFAULT '1.0.0',
	`isPublished` boolean DEFAULT false,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `apps_id` PRIMARY KEY(`id`),
	CONSTRAINT `apps_appId_unique` UNIQUE(`appId`)
);
--> statement-breakpoint
CREATE TABLE `awareness_profiles` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`mindZodiacSign` varchar(32),
	`mindDegree` decimal(5,2),
	`bodyZodiacSign` varchar(32),
	`bodyDegree` decimal(5,2),
	`heartZodiacSign` varchar(32),
	`heartDegree` decimal(5,2),
	`nineSignature` json,
	`consciousnessLevel` int DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `awareness_profiles_id` PRIMARY KEY(`id`),
	CONSTRAINT `awareness_profiles_userId_unique` UNIQUE(`userId`)
);
--> statement-breakpoint
CREATE TABLE `channels` (
	`id` int AUTO_INCREMENT NOT NULL,
	`channelId` varchar(128) NOT NULL,
	`channelName` varchar(128),
	`circuitId` int NOT NULL,
	`gate1` int NOT NULL,
	`gate2` int NOT NULL,
	`architecture` varchar(64),
	`description` text,
	`isCrossCircuit` boolean DEFAULT false,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `channels_id` PRIMARY KEY(`id`),
	CONSTRAINT `channels_channelId_unique` UNIQUE(`channelId`)
);
--> statement-breakpoint
CREATE TABLE `circuits` (
	`id` int AUTO_INCREMENT NOT NULL,
	`circuitName` varchar(64) NOT NULL,
	`theme` varchar(128),
	`architecture` varchar(64),
	`consciousnessLevel` int,
	`description` text,
	`gateIds` json,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `circuits_id` PRIMARY KEY(`id`),
	CONSTRAINT `circuits_circuitName_unique` UNIQUE(`circuitName`)
);
--> statement-breakpoint
CREATE TABLE `gates` (
	`id` int AUTO_INCREMENT NOT NULL,
	`gateNumber` int NOT NULL,
	`gateName` varchar(128),
	`description` text,
	`circuit` enum('Knowing','Understanding','Sensing','Ego','Integration'),
	`line` int,
	`color` varchar(32),
	`tone` int,
	`base` varchar(32),
	`degree` int,
	`minute` int,
	`second` int,
	`axis` varchar(32),
	`zodiacHouse` varchar(32),
	`isIntegrationGate` boolean DEFAULT false,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `gates_id` PRIMARY KEY(`id`),
	CONSTRAINT `gates_gateNumber_unique` UNIQUE(`gateNumber`)
);
--> statement-breakpoint
CREATE TABLE `orchestrator_log` (
	`id` int AUTO_INCREMENT NOT NULL,
	`eventType` enum('scaffolding_analyzed','app_generated','widget_generated','resonance_calculated','profile_completed'),
	`userId` int,
	`scaffoldingId` int,
	`appId` int,
	`widgetId` int,
	`eventData` json,
	`activeGates` json,
	`activeCircuits` json,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `orchestrator_log_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `resonance_pairs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId1` int NOT NULL,
	`userId2` int NOT NULL,
	`resonanceScore` decimal(5,2),
	`dimensionOverlap` json,
	`p2pTier` enum('P2P','B2P','B2B'),
	`isActive` boolean DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `resonance_pairs_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `scaffolding_documents` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`fileName` varchar(255) NOT NULL,
	`fileType` varchar(32) NOT NULL,
	`s3Key` varchar(512) NOT NULL,
	`s3Url` text,
	`fileSize` int,
	`analysisStatus` enum('pending','analyzing','complete','error') DEFAULT 'pending',
	`analysisResult` json,
	`detectedGates` json,
	`detectedCircuits` json,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `scaffolding_documents_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `widgets` (
	`id` int AUTO_INCREMENT NOT NULL,
	`widgetId` varchar(128) NOT NULL,
	`widgetName` varchar(255) NOT NULL,
	`description` text,
	`creatorUserId` int NOT NULL,
	`ownerUserId` int,
	`userId` int NOT NULL,
	`homeScreenPosition` int,
	`positionX` decimal(5,2),
	`positionY` decimal(5,2),
	`width` decimal(5,2),
	`height` decimal(5,2),
	`sourceScaffoldingId` int,
	`tailoredForUserId` int,
	`awarenessSignature` json,
	`widgetCode` text,
	`widgetCodeS3Key` varchar(512),
	`activeGates` json,
	`activeCircuits` json,
	`isVisible` boolean DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `widgets_id` PRIMARY KEY(`id`),
	CONSTRAINT `widgets_widgetId_unique` UNIQUE(`widgetId`)
);
