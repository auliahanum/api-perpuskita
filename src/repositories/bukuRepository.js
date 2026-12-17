const prisma = require('../db');

// Kolom yang dikirim ke klien. created_at sengaja tidak ikut.
const kolom = {
  id: true,
  user_id: true,
  judul: true,
  penulis: true,
  tahun_terbit: true,
  stok: true,
  punya_isi: true, // isi lengkap TIDAK ikut daftar (berat), cukup penanda ini
};

// Selain kolom buku, ikutkan id pinjaman AKTIF milik pengguna yang login
// (kalau ada), supaya klien tahu harus menampilkan "Pinjam" atau "Kembalikan".
function selectUntuk(userId) {
  return {
    ...kolom,
    peminjaman: {
      where: { user_id: userId, tanggal_kembali: null },
      select: { id: true },
      take: 1,
    },
  };
}

function ratakan(row) {
  if (!row) return row;
  const { peminjaman, ...sisa } = row;
  return { ...sisa, peminjaman_aktif_id: peminjaman && peminjaman.length ? peminjaman[0].id : null };
}

// Katalog dibagi ke semua pengguna, jadi TIDAK dibatasi user_id,
// kecuali filterUserId diisi (filter "Buku Saya").
function buildWhere(q, filterUserId = null) {
  const where = {};
  if (filterUserId) where.user_id = filterUserId;
  if (q) {
    where.OR = [
      { judul: { contains: q, mode: 'insensitive' } },
      { penulis: { contains: q, mode: 'insensitive' } },
    ];
  }
  return where;
}

async function create(data) {
  return ratakan(await prisma.buku.create({ data, select: selectUntuk(data.user_id) }));
}

async function findAll(userId, q, limit, offset, filterUserId = null) {
  const rows = await prisma.buku.findMany({
    where: buildWhere(q, filterUserId),
    orderBy: { id: 'desc' },
    take: limit,
    skip: offset,
    select: selectUntuk(userId),
  });
  return rows.map(ratakan);
}

async function count(q, filterUserId = null) {
  return prisma.buku.count({ where: buildWhere(q, filterUserId) });
}

async function findById(id, userId) {
  return ratakan(await prisma.buku.findUnique({ where: { id }, select: selectUntuk(userId) }));
}

async function update(id, data, userId) {
  return ratakan(await prisma.buku.update({ where: { id }, data, select: selectUntuk(userId) }));
}

async function remove(id) {
  await prisma.buku.delete({ where: { id } });
}

// Isi lengkap buku (hanya dipakai endpoint baca).
async function findIsi(id) {
  return prisma.buku.findUnique({
    where: { id },
    select: { id: true, user_id: true, judul: true, penulis: true, punya_isi: true, isi: true },
  });
}

async function findPinjamanAktif(userId, bukuId) {
  return prisma.peminjaman.findFirst({
    where: { user_id: userId, buku_id: bukuId, tanggal_kembali: null },
    select: { id: true, jatuh_tempo: true },
  });
}

async function countPinjamanAktif(bukuId) {
  return prisma.peminjaman.count({ where: { buku_id: bukuId, tanggal_kembali: null } });
}

module.exports = { create, findAll, count, findById, update, remove, countPinjamanAktif, findIsi, findPinjamanAktif };
