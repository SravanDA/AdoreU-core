/*
  Warnings:

  - You are about to drop the `customer_preferences` table. If the table is not empty, all the data it contains will be lost.

*/
-- CreateEnum
CREATE TYPE "VipOverride" AS ENUM ('auto', 'manual_vip', 'manual_revoked');

-- DropForeignKey
ALTER TABLE "customer_preferences" DROP CONSTRAINT "customer_preferences_customer_id_fkey";

-- DropForeignKey
ALTER TABLE "customer_preferences" DROP CONSTRAINT "customer_preferences_workspace_id_fkey";

-- AlterTable
ALTER TABLE "customers" ADD COLUMN     "vip_override" "VipOverride" NOT NULL DEFAULT 'auto';

-- DropTable
DROP TABLE "customer_preferences";

-- DropEnum
DROP TYPE "PreferenceType";
