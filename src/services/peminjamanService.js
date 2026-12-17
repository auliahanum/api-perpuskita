const peminjamanRepository = require('../repositories/peminjamanRepository');
const { normalizePagination } = require('../utils/pagination');

const LAMA_PINJAM_HARI = 7;

async function list(userId, status, rawPage, rawLimit) {
  const { page, limit } = normalizePagination(rawPage, rawLimit);
  const offset = (page - 1) * limit;
  const st = status === 'aktif' || status === 'selesai' ? status : undefined;

  const data = await peminjamanRepository.findAllByUser(userId, st, limit, offset);
  const total = await peminjamanRepository.countByUser(userId, st);
  return { data, total, page, limit };
}

async function pinjam(userId, bukuId) {
  const jatuhTempo = new Date(Date.now() + LAMA_PINJAM_HARI * 24 * 60 * 60 * 1000);
  return peminjamanRepository.pinjam(userId, bukuId, jatuhTempo);
}

async function kembalikan(userId, id) {
  return peminjamanRepository.kembalikan(userId, id);
}

module.exports = { list, pinjam, kembalikan, LAMA_PINJAM_HARI };
