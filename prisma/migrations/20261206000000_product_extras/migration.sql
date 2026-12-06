-- AlterTable
ALTER TABLE `Product` ADD COLUMN `productType` VARCHAR(40) NULL,
    ADD COLUMN `sizeInfo` VARCHAR(80) NULL,
    ADD COLUMN `contents` VARCHAR(500) NULL,
    ADD COLUMN `isCustomizable` BOOLEAN NOT NULL DEFAULT false,
    ADD COLUMN `customNote` VARCHAR(300) NULL;
