const prisma = require('../db');
const { NotFoundError, ConflictError, ForbiddenError } = require('../errors');

const select = {
  id: true,
  buku_id: true,
  tanggal_pinjam: true,
  jatuh_tempo: true,
  tanggal_kembali: true,
  buku: { select: { judul: true, penulis: true, punya_isi: true } },
};

function ratakan(row) {
  const { buku, ...sisa } = row;
  return {
    ...sisa,
    judul: buku.judul,
    penulis: buku.penulis,
    punya_isi: buku.punya_isi,
    terlambat: !row.tanggal_kembali && new Date(row.jatuh_tempo) < new Date(),
  };
}

function buildWhere(userId, status) {
  const where = { user_id: userId };
  if (status === 'aktif') where.tanggal_kembali = null;
  if (status === 'selesai') where.tanggal_kembali = { not: null };
  return where;
}

async function findAllByUser(userId, status, limit, offset) {
  const rows = await prisma.peminjaman.findMany({
    where: buildWhere(userId, status),
    orderBy: { id: 'desc' },
    take: limit,
    skip: offset,
    select,
  });
  return rows.map(ratakan);
}

async function countByUser(userId, status) {
  return prisma.peminjaman.count({ where: buildWhere(userId, status) });
}

// Pinjam: semua langkah dalam SATU transaksi supaya stok tidak bisa
// minus walau dua orang meminjam buku terakhir di saat yang sama.
async function pinjam(userId, bukuId, jatuhTempo) {
  return prisma.$transaction(async (tx) => {
    const buku = await tx.buku.findUnique({ where: { id: bukuId }, select: { id: true } });
    if (!buku) throw new NotFoundError('buku tidak ditemukan');

    const sudah = await tx.peminjaman.findFirst({
      where: { user_id: userId, buku_id: bukuId, tanggal_kembali: null },
      select: { id: true },
    });
    if (sudah) throw new ConflictError('Anda sedang meminjam buku ini');

    // Kurangi stok hanya kalau masih > 0 (atomik di database).
    const r = await tx.buku.updateMany({
      where: { id: bukuId, stok: { gt: 0 } },
      data: { stok: { decrement: 1 } },
    });
    if (r.count === 0) throw new ConflictError('stok buku habis');

    const row = await tx.peminjaman.create({
      data: { user_id: userId, buku_id: bukuId, jatuh_tempo: jatuhTempo },
      select,
    });
    return ratakan(row);
  });
}

async function kembalikan(userId, id) {
  return prisma.$transaction(async (tx) => {
    const p = await tx.peminjaman.findUnique({ where: { id }, select: { id: true, user_id: true, buku_id: true } });
    if (!p) throw new NotFoundError('data peminjaman tidak ditemukan');
    if (p.user_id !== userId) throw new ForbiddenError('Anda bukan peminjam ini');

    // Hanya berhasil kalau belum dikembalikan (cegah stok bertambah dua kali).
    const r = await tx.peminjaman.updateMany({
      where: { id, tanggal_kembali: null },
      data: { tanggal_kembali: new Date() },
    });
    if (r.count === 0) throw new ConflictError('buku ini sudah dikembalikan');

    await tx.buku.update({ where: { id: p.buku_id }, data: { stok: { increment: 1 } } });
    return ratakan(await tx.peminjaman.findUnique({ where: { id }, select }));
  });
}

module.exports = { findAllByUser, countByUser, pinjam, kembalikan };
