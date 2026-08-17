function getAll(db) {
  return db.prepare('SELECT * FROM organizations ORDER BY name ASC').all();
}

function getById(db, id) {
  return db.prepare('SELECT * FROM organizations WHERE id = ?').get(id);
}

function getUsers(db, orgId) {
  return db.prepare('SELECT * FROM users WHERE org_id = ? ORDER BY name ASC').all(orgId);
}

module.exports = { getAll, getById, getUsers };
