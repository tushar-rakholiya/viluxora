-- Drop legacy customize carousel tables (replaced by custom design form)
DROP TABLE IF EXISTS `HomeCustomizeSlide`;
DROP TABLE IF EXISTS `HomeCustomizeSetting`;

-- CreateTable
CREATE TABLE `CustomNailDesignRequest` (
    `id` VARCHAR(191) NOT NULL,
    `name` VARCHAR(120) NOT NULL,
    `email` VARCHAR(254) NOT NULL,
    `phone` VARCHAR(20) NOT NULL,
    `notes` TEXT NOT NULL,
    `designImage` LONGTEXT NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `CustomNailDesignRequest_createdAt_idx`(`createdAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
