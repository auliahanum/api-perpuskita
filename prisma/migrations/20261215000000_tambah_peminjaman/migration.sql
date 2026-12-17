-- CreateTable
CREATE TABLE "peminjaman" (
    "id" SERIAL NOT NULL,
    "user_id" INTEGER NOT NULL,
    "buku_id" INTEGER NOT NULL,
    "tanggal_pinjam" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "jatuh_tempo" TIMESTAMP(6) NOT NULL,
    "tanggal_kembali" TIMESTAMP(6),

    CONSTRAINT "peminjaman_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "peminjaman_user_id_idx" ON "peminjaman"("user_id");

-- CreateIndex
CREATE INDEX "peminjaman_buku_id_idx" ON "peminjaman"("buku_id");

-- AddForeignKey
ALTER TABLE "peminjaman" ADD CONSTRAINT "peminjaman_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "peminjaman" ADD CONSTRAINT "peminjaman_buku_id_fkey" FOREIGN KEY ("buku_id") REFERENCES "buku"("id") ON DELETE CASCADE ON UPDATE CASCADE;
