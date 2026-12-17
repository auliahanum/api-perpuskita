
const buku = require('./buku');
const peminjaman = require('./peminjaman');

module.exports = {
  openapi: '3.0.0',
  info: {
    title: 'API Perpuskita',
    version: '1.0.0',
    description: 'Dokumentasi API Perpuskita',
  },
  tags: [buku.tag, peminjaman.tag],
  paths: {
    ...buku.paths,
    ...peminjaman.paths,
  },
};
