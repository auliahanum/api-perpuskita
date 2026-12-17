const { InvalidInputError } = require('../errors');

function validate(body, aturan) {
  const data = {};

  for (const [kolom, rule] of Object.entries(aturan)) {
    const nilai = body[kolom];

    if (rule.wajib && (nilai === undefined || nilai === null || nilai === '')) {
      throw new InvalidInputError(`${kolom} wajib diisi`);
    }

    if (nilai === undefined || nilai === null) continue;

    if (rule.tipe === 'teks') {
      if (typeof nilai !== 'string') {
        throw new InvalidInputError(`${kolom} harus berupa teks`);
      }

      const hasil = nilai.trim();

      if (rule.wajib && !hasil) {
        throw new InvalidInputError(`${kolom} wajib diisi`);
      }

      if (rule.max && hasil.length > rule.max) {
        throw new InvalidInputError(`${kolom} maksimal ${rule.max} karakter`);
      }

      data[kolom] = hasil;
    }

    if (rule.tipe === 'bulat') {
      const hasil = Number(nilai);

      if (!Number.isInteger(hasil)) {
        throw new InvalidInputError(`${kolom} harus berupa bilangan bulat`);
      }

      if (rule.min !== undefined && hasil < rule.min) {
        throw new InvalidInputError(`${kolom} minimal ${rule.min}`);
      }

      data[kolom] = hasil;
    }
  }

  return data;
}

// parseId: ubah parameter URL (string) jadi bilangan bulat positif,
// kalau tidak valid balas 400 (bukan membiarkan Prisma error 500).
function parseId(raw) {
  const id = Number(raw);
  if (!Number.isInteger(id) || id < 1) {
    throw new InvalidInputError('id tidak valid');
  }
  return id;
}

module.exports = { validate, parseId };
