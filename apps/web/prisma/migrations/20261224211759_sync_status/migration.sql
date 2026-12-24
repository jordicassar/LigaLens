-- CreateTable
CREATE TABLE "SyncStatus" (
    "job" TEXT NOT NULL,
    "finishedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SyncStatus_pkey" PRIMARY KEY ("job")
);
