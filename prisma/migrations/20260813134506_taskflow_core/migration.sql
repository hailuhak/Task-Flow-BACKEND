/*
  Warnings:

  - A unique constraint covering the columns `[workspaceId,name]` on the table `Label` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `workspaceId` to the `Label` table without a default value. This is not possible if the table is not empty.

*/
-- DropIndex
DROP INDEX "Label_name_key";

-- AlterTable
ALTER TABLE "Label" ADD COLUMN     "workspaceId" INTEGER NOT NULL;

-- CreateIndex
CREATE INDEX "Label_workspaceId_idx" ON "Label"("workspaceId");

-- CreateIndex
CREATE UNIQUE INDEX "Label_workspaceId_name_key" ON "Label"("workspaceId", "name");

-- AddForeignKey
ALTER TABLE "Label" ADD CONSTRAINT "Label_workspaceId_fkey" FOREIGN KEY ("workspaceId") REFERENCES "Workspace"("id") ON DELETE CASCADE ON UPDATE CASCADE;
