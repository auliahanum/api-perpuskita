const tag = 'Peminjaman';
const idParam = { name: 'id', in: 'path', required: true, schema: { type: 'integer' } };

module.exports = {
  tag,
  paths: {
    '/peminjaman': {
      get: {
        tags: [tag],
        summary: 'Daftar peminjaman milik saya',
        parameters: [
          { name: 'status', in: 'query', schema: { type: 'string', enum: ['aktif', 'selesai'] } },
          { name: 'page', in: 'query', schema: { type: 'integer' } },
          { name: 'limit', in: 'query', schema: { type: 'integer' } },
        ],
        responses: { 200: { description: 'Berhasil mengambil data' } },
      },
      post: {
        tags: [tag],
        summary: 'Meminjam buku (stok berkurang 1, jatuh tempo 7 hari)',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { type: 'object', properties: { buku_id: { type: 'integer', example: 1 } }, required: ['buku_id'] },
            },
          },
        },
        responses: {
          201: { description: 'Berhasil meminjam' },
          404: { description: 'Buku tidak ditemukan' },
          409: { description: 'Stok habis / sedang dipinjam oleh Anda' },
        },
      },
    },
    '/peminjaman/{id}/kembali': {
      put: {
        tags: [tag],
        summary: 'Mengembalikan buku (stok bertambah 1)',
        parameters: [idParam],
        responses: {
          200: { description: 'Berhasil dikembalikan' },
          403: { description: 'Bukan peminjam' },
          404: { description: 'Data tidak ditemukan' },
          409: { description: 'Sudah dikembalikan' },
        },
      },
    },
  },
};
