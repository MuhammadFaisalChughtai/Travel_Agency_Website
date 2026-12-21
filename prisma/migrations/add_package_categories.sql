-- Add seasonal/occasion categories column to Package table (MySQL)
-- Safe to run on production database; stores JSON array e.g. ["EASTER","SUMMER","WINTER","CHRISTMAS","RAMADAN","EID"]
ALTER TABLE `Package` ADD COLUMN `categories` TEXT NULL;
