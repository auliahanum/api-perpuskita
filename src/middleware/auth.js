const jwt = require('jsonwebtoken');
const config = require('../config');


function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  if (!header) {
    return res.status(401).json({ error: { message: 'token tidak ditemukan', code: 'UNAUTHORIZED' } });
  }

  const token = header.slice(0, 7).toLowerCase() === 'bearer ' ? header.slice(7) : header;

  try {
    const payload = jwt.verify(token, config.jwtSecret, { algorithms: ['HS256'] });
    req.userId = Number(payload.sub);
    next();
  } catch (err) {
    return res.status(401).json({ error: { message: 'token tidak valid', code: 'UNAUTHORIZED' } });
  }
}

module.exports = { requireAuth };