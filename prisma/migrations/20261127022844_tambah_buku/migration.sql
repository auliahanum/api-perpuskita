-- CreateTable
CREATE TABLE "buku" (
    "id" SERIAL NOT NULL,
    "user_id" INTEGER NOT NULL,
    "judul" VARCHAR(150) NOT NULL,
    "penulis" VARCHAR(100) NOT NULL,
    "tahun_terbit" INTEGER NOT NULL,
    "stok" INTEGER NOT NULL,
    "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "buku_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "buku_user_id_idx" ON "buku"("user_id");

-- AddForeignKey
ALTER TABLE "buku" ADD CONSTRAINT "buku_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
