function getCases(db, { orgId, status, search, page = 1, pageSize = 20 }) {
  let where = 'WHERE c.org_id = ?';
  const params = [orgId];

  if (status) { where += ' AND c.status = ?'; params.push(status); }
  if (search) {
    where += ' AND (c.case_number LIKE ? OR c.vin LIKE ? OR c.buyer_name LIKE ? OR c.seller_name LIKE ? OR c.make LIKE ? OR c.model LIKE ?)';
    const like = `%${search}%`;
    params.push(like, like, like, like, like, like);
  }

  const offset = (page - 1) * pageSize;
  const total = db.prepare(`SELECT COUNT(*) as c FROM cases c ${where}`).get(...params).c;
  const rows = db.prepare(`
    SELECT c.*, u.name as assigned_name
    FROM cases c
    LEFT JOIN users u ON u.id = c.assigned_to
    ${where}
    ORDER BY c.created_at DESC
    LIMIT ? OFFSET ?
  `).all(...params, pageSize, offset);

  return { cases: rows, total, page, pageSize };
}

function getCaseById(db, id) {
  const c = db.prepare(`
    SELECT c.*, u.name as assigned_name, u.email as assigned_email
    FROM cases c
    LEFT JOIN users u ON u.id = c.assigned_to
    WHERE c.id = ?
  `).get(id);
  if (!c) return null;

  c.notes = db.prepare(`
    SELECT n.*, u.name as author_name
    FROM notes n
    LEFT JOIN users u ON u.id = n.author_id
    WHERE n.case_id = ?
    ORDER BY n.created_at ASC
  `).all(id);

  c.attachments = db.prepare(`SELECT * FROM attachments WHERE case_id = ? ORDER BY created_at ASC`).all(id);

  c.audit_log = db.prepare(`
    SELECT a.*, u.name as user_name
    FROM audit_log a
    LEFT JOIN users u ON u.id = a.user_id
    WHERE a.case_id = ?
    ORDER BY a.created_at ASC
  `).all(id);

  return c;
}

function createCase(db, data) {
  const stmt = db.prepare(`
    INSERT INTO cases (org_id, case_number, vin, year, make, model, auction_name, buyer_name, seller_name, claim_type, status, deadline, assigned_to)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'New', ?, ?)
  `);
  const result = stmt.run(
    data.org_id, data.case_number, data.vin || null, data.year || null,
    data.make || null, data.model || null, data.auction_name || null,
    data.buyer_name || null, data.seller_name || null,
    data.claim_type || null, data.deadline || null, data.assigned_to || null
  );
  return getCaseById(db, result.lastInsertRowid);
}

function updateStatus(db, id, status, userId) {
  const c = db.prepare('SELECT status FROM cases WHERE id = ?').get(id);
  if (!c) return null;
  db.prepare(`UPDATE cases SET status = ?, updated_at = datetime('now') WHERE id = ?`).run(status, id);
  db.prepare(`INSERT INTO audit_log (case_id, user_id, action, from_status, to_status) VALUES (?, ?, 'Status Changed', ?, ?)`).run(id, userId || null, c.status, status);
  return getCaseById(db, id);
}

function addNote(db, caseId, { body, author_id, is_internal }) {
  db.prepare(`INSERT INTO notes (case_id, author_id, body, is_internal) VALUES (?, ?, ?, ?)`).run(caseId, author_id || null, body, is_internal ? 1 : 0);
  db.prepare(`UPDATE cases SET updated_at = datetime('now') WHERE id = ?`).run(caseId);
}

function generateCaseNumber(db, orgId) {
  const year = new Date().getFullYear();
  const prefix = orgId === 1 ? 'ARB' : 'ARB';
  const last = db.prepare(`SELECT case_number FROM cases WHERE org_id = ? ORDER BY id DESC LIMIT 1`).get(orgId);
  let next = 1;
  if (last) {
    const m = last.case_number.match(/(\d+)$/);
    if (m) next = parseInt(m[1]) + 1;
  }
  return `${prefix}-${year}-${String(next).padStart(4, '0')}`;
}

module.exports = { getCases, getCaseById, createCase, updateStatus, addNote, generateCaseNumber };
