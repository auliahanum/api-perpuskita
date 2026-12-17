const bukuService = require('../services/bukuService');
const { ok, paginated } = require('../utils/response');
const { parseId } = require('../utils/validate');

async function list(req, res, next) {
  try {
    const q = typeof req.query.q === 'string' ? req.query.q : '';
    const milikSaya = req.query.milik === 'saya';
    const { data, total, page, limit } = await bukuService.list(req.userId, q, req.query.page, req.query.limit, milikSaya);
    paginated(res, 200, data, page, limit, total);
  } catch (err) {
    next(err);
  }
}

async function detail(req, res, next) {
  try {
    ok(res, 200, await bukuService.detail(req.userId, parseId(req.params.id)));
  } catch (err) {
    next(err);
  }
}

async function create(req, res, next) {
  try {
    ok(res, 201, await bukuService.create(req.userId, req.body));
  } catch (err) {
    next(err);
  }
}

async function update(req, res, next) {
  try {
    ok(res, 200, await bukuService.update(req.userId, parseId(req.params.id), req.body));
  } catch (err) {
    next(err);
  }
}

async function remove(req, res, next) {
  try {
    await bukuService.remove(req.userId, parseId(req.params.id));
    ok(res, 200, { message: 'data berhasil dihapus' });
  } catch (err) {
    next(err);
  }
}

async function baca(req, res, next) {
  try {
    ok(res, 200, await bukuService.baca(req.userId, parseId(req.params.id)));
  } catch (err) {
    next(err);
  }
}

module.exports = { list, detail, create, update, remove, baca };