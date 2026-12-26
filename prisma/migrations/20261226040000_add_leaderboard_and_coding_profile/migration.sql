BEGIN;

-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "wrapped_stats";

-- CreateTable
CREATE TABLE "wrapped_stats"."Leaderboard" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "githubId" TEXT NOT NULL,
    "username" TEXT NOT NULL,
    "name" TEXT,
    "avatarUrl" TEXT NOT NULL,
    "favouriteLanguage" TEXT,
    "totalCommits" INTEGER NOT NULL,
    "gitMoney" DECIMAL(65,30) NOT NULL,
    "year" INTEGER NOT NULL,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,
    "lastGeneratedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "Leaderboard_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "wrapped_stats"."CodingProfile" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "githubId" TEXT NOT NULL,
    "username" TEXT NOT NULL,
    "languageDistribution" JSONB NOT NULL,
    "favouriteWeekday" INTEGER,
    "favouriteMonth" INTEGER,
    "totalCommits" INTEGER NOT NULL,
    "totalPRs" INTEGER NOT NULL,
    "totalIssues" INTEGER NOT NULL,
    "gitMoney" DECIMAL(65,30) NOT NULL,
    "weekdayDistribution" INTEGER[] NOT NULL,
    "monthlyDistribution" INTEGER[] NOT NULL,
    "longestStreak" INTEGER NOT NULL,
    "activeDays" INTEGER NOT NULL,
    "year" INTEGER NOT NULL,
    "matchingEnabled" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "CodingProfile_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "CodingProfile_weekdayDistribution_check"
        CHECK (array_dims("weekdayDistribution") IS NOT DISTINCT FROM '[1:7]'),
    CONSTRAINT "CodingProfile_monthlyDistribution_check"
        CHECK (array_dims("monthlyDistribution") IS NOT DISTINCT FROM '[1:12]')
);

-- CreateIndex
CREATE INDEX "Leaderboard_year_lastGeneratedAt_idx" ON "wrapped_stats"."Leaderboard"("year", "lastGeneratedAt");

-- CreateIndex
CREATE INDEX "Leaderboard_year_totalCommits_idx" ON "wrapped_stats"."Leaderboard"("year", "totalCommits" DESC);

-- CreateIndex
CREATE UNIQUE INDEX "Leaderboard_githubId_year_key" ON "wrapped_stats"."Leaderboard"("githubId", "year");

-- CreateIndex
CREATE INDEX "CodingProfile_year_matchingEnabled_totalCommits_idx" ON "wrapped_stats"."CodingProfile"("year", "matchingEnabled", "totalCommits");

-- CreateIndex
CREATE UNIQUE INDEX "CodingProfile_githubId_year_key" ON "wrapped_stats"."CodingProfile"("githubId", "year");

COMMIT;
