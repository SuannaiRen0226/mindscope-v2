-- AlterTable
ALTER TABLE "GuestSession" ADD COLUMN     "ageBand" "AgeBand" NOT NULL DEFAULT 'NOT_PROVIDED';

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "passwordHash" TEXT;
