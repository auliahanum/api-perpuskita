-- AlterTable
ALTER TABLE "buku" ADD COLUMN     "isi" TEXT,
ADD COLUMN     "punya_isi" BOOLEAN NOT NULL DEFAULT false;
