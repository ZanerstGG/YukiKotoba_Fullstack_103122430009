-- CreateEnum
CREATE TYPE "JlptLevel" AS ENUM ('N5', 'N4', 'N3', 'N2', 'N1');

-- CreateTable
CREATE TABLE "kosakata" (
    "id" UUID NOT NULL,
    "nihongo" VARCHAR(50) NOT NULL,
    "romaji" VARCHAR(100) NOT NULL,
    "arti" VARCHAR(100) NOT NULL,
    "category" VARCHAR(60) NOT NULL,
    "tag" VARCHAR(40),
    "level" "JlptLevel" NOT NULL DEFAULT 'N5',
    "sudah_hafal" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "kosakata_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "kosakata_nihongo_key" ON "kosakata"("nihongo");
