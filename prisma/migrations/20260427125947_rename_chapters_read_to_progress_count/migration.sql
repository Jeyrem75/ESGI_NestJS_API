/*
  Warnings:

  - You are about to drop the column `chaptersRead` on the `Manga` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "Manga" DROP COLUMN "chaptersRead",
ADD COLUMN     "progressCount" INTEGER NOT NULL DEFAULT 0;
