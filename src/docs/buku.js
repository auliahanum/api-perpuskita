const crudDocs = require('./crud');

const docs = crudDocs({
  tag: 'Perpustakaan',
  path: 'buku',
  properties: {
    judul: { type: 'string', maxLength: 150, example: 'Pemrograman Flutter' },
    penulis: { type: 'string', maxLength: 100, example: 'Dewi Lestari' },
    tahun_terbit: { type: 'integer', example: 2024 },
    stok: { type: 'integer', example: 4 },
    isi: { type: 'string', description: 'Teks bacaan (opsional)' },
  },
  required: ['judul', 'penulis', 'tahun_terbit', 'stok'],
});

docs.paths['/buku/{id}/baca'] = {
  get: {
    tags: [docs.tag],
    summary: 'Membaca isi buku (hanya pemilik atau peminjam aktif)',
    parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
    responses: {
      200: { description: 'Isi buku' },
      403: { description: 'Belum meminjam / masa pinjam habis' },
      404: { description: 'Buku tidak ada / belum memiliki isi' },
    },
  },
};

module.exports = docs;