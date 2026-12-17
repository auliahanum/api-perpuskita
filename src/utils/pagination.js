
function normalizePagination(rawPage, rawLimit) {
  const page = Math.max(1, parseInt(rawPage, 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(rawLimit, 10) || 10));

  return { page, limit };
}

module.exports = { normalizePagination };
