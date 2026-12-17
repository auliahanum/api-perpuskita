const peminjamanService = require('../services/peminjamanService');
const { ok, paginated } = require('../utils/response');
const { parseId } = require('../utils/validate');

async function list(req, res, next) {
  try {
    const status = typeof req.query.status === 'string' ? req.query.status : '';
    const { data, total, page, limit } = await peminjamanService.list(
      req.userId, status, req.query.page, req.query.limit);
    paginated(res, 200, data, page, limit, total);
  } catch (err) {
    next(err);
  }
}

async function pinjam(req, res, next) {
  try {
    const bukuId = parseId(req.body && req.body.buku_id);
    ok(res, 201, await peminjamanService.pinjam(req.userId, bukuId));
  } catch (err) {
    next(err);
  }
}

async function kembalikan(req, res, next) {
  try {
    ok(res, 200, await peminjamanService.kembalikan(req.userId, parseId(req.params.id)));
  } catch (err) {
    next(err);
  }
}

module.exports = { list, pinjam, kembalikan };
