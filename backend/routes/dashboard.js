const express = require('express');
const router = express.Router();

// GET /api/dashboard?org=1
router.get('/', (req, res) => {
  try {
    const db = req.app.locals.db;
    const orgId = parseInt(req.query.org);
    if (!orgId) return res.status(400).json({ error: 'org query param required' });

    const today = new Date().toISOString().slice(0, 10);

    const totalOpen = db.prepare(`SELECT COUNT(*) as c FROM cases WHERE org_id = ? AND status NOT IN ('Resolved','Denied')`).get(orgId).c;
    const overdue = db.prepare(`SELECT COUNT(*) as c FROM cases WHERE org_id = ? AND status NOT IN ('Resolved','Denied') AND deadline < ?`).get(orgId, today).c;
    const resolved = db.prepare(`SELECT COUNT(*) as c FROM cases WHERE org_id = ? AND status = 'Resolved'`).get(orgId).c;
    const denied = db.prepare(`SELECT COUNT(*) as c FROM cases WHERE org_id = ? AND status = 'Denied'`).get(orgId).c;
    const total = db.prepare(`SELECT COUNT(*) as c FROM cases WHERE org_id = ?`).get(orgId).c;

    // Avg resolution time (days) for resolved cases
    const resolvedCases = db.prepare(`SELECT created_at, updated_at FROM cases WHERE org_id = ? AND status = 'Resolved'`).all(orgId);
    let avgResolutionDays = null;
    if (resolvedCases.length > 0) {
      const totalDays = resolvedCases.reduce((sum, c) => {
        const diff = (new Date(c.updated_at) - new Date(c.created_at)) / 86400000;
        return sum + diff;
      }, 0);
      avgResolutionDays = Math.round(totalDays / resolvedCases.length);
    }

    // Cases by status
    const byStatus = db.prepare(`SELECT status, COUNT(*) as count FROM cases WHERE org_id = ? GROUP BY status`).all(orgId);

    // Recent cases (last 5)
    const recentCases = db.prepare(`
      SELECT c.id, c.case_number, c.make, c.model, c.year, c.status, c.deadline, c.buyer_name, c.claim_type, c.created_at
      FROM cases c WHERE c.org_id = ? ORDER BY c.created_at DESC LIMIT 5
    `).all(orgId);

    // Overdue cases detail
    const overdueCases = db.prepare(`
      SELECT c.id, c.case_number, c.make, c.model, c.year, c.status, c.deadline, c.buyer_name, c.claim_type
      FROM cases c WHERE c.org_id = ? AND c.status NOT IN ('Resolved','Denied') AND c.deadline < ?
      ORDER BY c.deadline ASC LIMIT 5
    `).all(orgId, today);

    res.json({
      data: {
        totalOpen, overdue, resolved, denied, total, avgResolutionDays,
        byStatus, recentCases, overdueCases,
      }
    });
  } catch (e) {
    console.error(e); res.status(500).json({ error: 'Failed to load dashboard' });
  }
});

module.exports = router;
