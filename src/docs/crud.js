
module.exports = function crudDocs({ tag, path, properties, required }) {
  const schema = {
    type: 'object',
    properties,
    required,
  };

  return {
    tag,
    paths: {
      [`/${path}`]: {
        get: {
          tags: [tag],
          summary: `Menampilkan semua data ${path}`,
          parameters: [
            { name: 'q', in: 'query', required: false, schema: { type: 'string' }, description: 'Cari judul atau penulis' },
            { name: 'page', in: 'query', required: false, schema: { type: 'integer', default: 1 } },
            { name: 'limit', in: 'query', required: false, schema: { type: 'integer', default: 10 } },
            { name: 'milik', in: 'query', required: false, schema: { type: 'string', enum: ['saya'] }, description: 'Isi "saya" untuk hanya menampilkan data milik pengguna yang login' },
          ],
          responses: {
            200: {
              description: 'Berhasil mengambil data',
            },
          },
        },
        post: {
          tags: [tag],
          summary: `Menambahkan data ${path}`,
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema,
              },
            },
          },
          responses: {
            201: {
              description: 'Berhasil menambahkan data',
            },
          },
        },
      },
      [`/${path}/{id}`]: {
        get: {
          tags: [tag],
          summary: `Menampilkan detail ${path}`,
          parameters: [
            {
              name: 'id',
              in: 'path',
              required: true,
              schema: { type: 'integer' },
            },
          ],
          responses: {
            200: { description: 'Berhasil mengambil detail data' },
            404: { description: 'Data tidak ditemukan' },
          },
        },
        put: {
          tags: [tag],
          summary: `Mengubah data ${path}`,
          parameters: [
            {
              name: 'id',
              in: 'path',
              required: true,
              schema: { type: 'integer' },
            },
          ],
          requestBody: {
            required: true,
            content: {
              'application/json': { schema },
            },
          },
          responses: {
            200: { description: 'Berhasil mengubah data' },
          },
        },
        delete: {
          tags: [tag],
          summary: `Menghapus data ${path}`,
          parameters: [
            {
              name: 'id',
              in: 'path',
              required: true,
              schema: { type: 'integer' },
            },
          ],
          responses: {
            200: { description: 'Berhasil menghapus data' },
          },
        },
      },
    },
  };
};
