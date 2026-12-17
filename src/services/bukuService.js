const bukuRepository = require('../repositories/bukuRepository');
const { normalizePagination } = require('../utils/pagination');
const { validate } = require('../utils/validate');
const { NotFoundError, ForbiddenError, ConflictError } = require('../errors');

// Aturan tiap kolom. Samakan dengan schema.prisma.
const aturan = {
  judul: { tipe: 'teks', wajib: true, max: 150 },
  penulis: { tipe: 'teks', wajib: true, max: 100 },
  tahun_terbit: { tipe: 'bulat', wajib: true, min: 1000 },
  stok: { tipe: 'bulat', wajib: true, min: 0 },
  isi: { tipe: 'teks', wajib: false, max: 100000 }, // teks bacaan, opsional
};

// Isi kosong disimpan sebagai null; punya_isi dipakai daftar buku sebagai penanda.
function olahIsi(data) {
  if ('isi' in data) {
    const ada = data.isi.length > 0;
    data.isi = ada ? data.isi : null;
    data.punya_isi = ada;
  }
  return data;
}

// Katalog bersama: semua pengguna yang login boleh melihat semua buku.
// milikSaya = true -> hanya buku yang ditambahkan pengguna yang login.
async function list(userId, q, rawPage, rawLimit, milikSaya = false) {
  const { page, limit } = normalizePagination(rawPage, rawLimit);
  const offset = (page - 1) * limit;

  const filterUser = milikSaya ? userId : null;
  const data = await bukuRepository.findAll(userId, q, limit, offset, filterUser);
  const total = await bukuRepository.count(q, filterUser);
  return { data, total, page, limit };
}

async function detail(userId, id) {
  const data = await bukuRepository.findById(id, userId);
  if (!data) throw new NotFoundError('data tidak ditemukan');
  return data;
}

// Ubah/hapus hanya boleh oleh pengguna yang menambahkan buku itu.
async function authorizeOwner(userId, id) {
  const data = await detail(userId, id);
  if (data.user_id !== userId) throw new ForbiddenError('Anda bukan pemilik data ini');
  return data;
}

async function create(userId, body) {
  const data = olahIsi(validate(body, aturan));
  // user_id diambil dari token, bukan dari isian klien
  return bukuRepository.create({ ...data, user_id: userId });
}

async function update(userId, id, body) {
  await authorizeOwner(userId, id);
  return bukuRepository.update(id, olahIsi(validate(body, aturan)), userId);
}

async function remove(userId, id) {
  await authorizeOwner(userId, id);
  if ((await bukuRepository.countPinjamanAktif(id)) > 0) {
    throw new ConflictError('buku sedang dipinjam, tidak bisa dihapus');
  }
  await bukuRepository.remove(id);
}

// Baca: boleh untuk pemilik buku, atau peminjam yang masa pinjamnya belum habis.
async function baca(userId, id) {
  const b = await bukuRepository.findIsi(id);
  if (!b) throw new NotFoundError('data tidak ditemukan');

  if (b.user_id !== userId) {
    const p = await bukuRepository.findPinjamanAktif(userId, id);
    if (!p) throw new ForbiddenError('pinjam buku ini dulu untuk membacanya');
    if (new Date(p.jatuh_tempo) < new Date()) {
      throw new ForbiddenError('masa pinjam sudah habis, kembalikan buku ini');
    }
  }

  if (!b.punya_isi || !b.isi) throw new NotFoundError('buku ini belum memiliki isi untuk dibaca');
  return { id: b.id, judul: b.judul, penulis: b.penulis, isi: b.isi };
}

module.exports = { list, detail, create, update, remove, baca };
