// Mengisi katalog awal. Aman dijalankan berkali-kali:
// buku yang judulnya sudah ada tidak akan ditambahkan lagi, tetapi isinya
// dilengkapi bila masih kosong.
//
//   npm run seed
require('dotenv').config();
const crypto = require('crypto');
const bcrypt = require('bcrypt');
const { PrismaClient } = require('@prisma/client');

const buku = require('./seed-data');
const prisma = new PrismaClient();

// Akun pemilik katalog resmi. Passwordnya acak dan tidak diketahui siapa pun,
// jadi akun ini tidak bisa dipakai login; buku miliknya tidak bisa diubah
// atau dihapus pengguna biasa.
const EMAIL_PERPUS = 'katalog@pustakakita.local';

async function main() {
  let perpus = await prisma.user.findUnique({ where: { email: EMAIL_PERPUS }, select: { id: true } });
  if (!perpus) {
    const hash = await bcrypt.hash(crypto.randomBytes(24).toString('hex'), 10);
    perpus = await prisma.user.create({
      data: { nama: 'Katalog Pustaka Kita', email: EMAIL_PERPUS, password: hash },
      select: { id: true },
    });
    console.log('akun katalog dibuat');
  }

  let baru = 0;
  let dilengkapi = 0;
  for (const b of buku) {
    const ada = await prisma.buku.findFirst({
      where: { user_id: perpus.id, judul: b.judul },
      select: { id: true, punya_isi: true },
    });

    if (!ada) {
      await prisma.buku.create({ data: { ...b, punya_isi: true, user_id: perpus.id } });
      baru++;
    } else if (!ada.punya_isi) {
      await prisma.buku.update({ where: { id: ada.id }, data: { isi: b.isi, punya_isi: true } });
      dilengkapi++;
    }
  }

  console.log(`selesai: ${baru} buku ditambahkan, ${dilengkapi} dilengkapi isinya, total katalog ${buku.length}`);
}

main()
  .catch((e) => {
    console.error('seed gagal:', e.message);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
