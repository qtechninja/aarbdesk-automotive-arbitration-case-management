const express = require('express');
const router = express.Router();
const { getCases, getCaseById, createCase, updateStatus, addNote, generateCaseNumber } = require('../models/cases');

const VALID_STATUSES = ['New', 'Under Review', 'Pending Decision', 'Resolved', 'Denied'];

const CLAIM_KEYWORDS = {
  'Mechanical Defect': ['mechanical', 'engine', 'transmission', 'motor', 'defect', 'brake', 'repair'],
  'Undisclosed Damage': ['damage', 'dent', 'scratc', 'collision', 'undisclosed', 'structural'],
  'Title/Ownership Dispute': ['title', 'ownership', 'lien', 'salvage title', 'brand'],
  'Odometer Rollback': ['odometer', 'mileage', 'rollback', 'miles'],
  'Flood/Salvage History': ['flood', 'water damage', 'salvage', 'hurricane', 'submerged'],
  'Misrepresentation': ['misrepresent', 'false', 'fraud', 'deceit', 'mislead', 'inaccurate'],
};

function parseEmail(text) {
  const t = text || '';

  // VIN: 17-char, letters+digits, no I/O/Q
  const vinMatch = t.match(/\b([A-HJ-NPR-Z0-9]{17})\b/i);
  const vin = vinMatch ? vinMatch[1].toUpperCase() : null;

  // Year
  const yearMatch = t.match(/\b(19[89]\d|20[0-3]\d)\b/);
  const year = yearMatch ? parseInt(yearMatch[1]) : null;

  // Make/Model — common patterns
  const makes = ['Toyota', 'Honda', 'Ford', 'Chevrolet', 'Nissan', 'BMW', 'Mercedes', 'Audi', 'Volkswagen', 'Hyundai', 'Kia', 'Mazda', 'Subaru', 'Jeep', 'Dodge', 'Ram', 'Tesla', 'Cadillac', 'Buick', 'GMC', 'Volvo', 'Lexus', 'Acura', 'Infiniti', 'Porsche', 'Land Rover', 'Lincoln', 'Chrysler'];
  let make = null, model = null;
  for (const m of makes) {
    if (new RegExp(`\\b${m}\\b`, 'i').test(t)) {
      make = m;
      const modelMatch = t.match(new RegExp(`\\b${m}\\s+([A-Z][\\w-]+)`, 'i'));
      if (modelMatch) model = modelMatch[1];
      break;
    }
  }

  // Buyer/Seller
  const buyerMatch = t.match(/buyer[:\s]+([A-Za-z][^\n,;]{2,40})/i) || t.match(/purchased by[:\s]+([A-Za-z][^\n,;]{2,40})/i) || t.match(/claimant[:\s]+([A-Za-z][^\n,;]{2,40})/i);
  const buyer_name = buyerMatch ? buyerMatch[1].trim() : null;

  const sellerMatch = t.match(/seller[:\s]+([A-Za-z][^\n,;]{2,40})/i) || t.match(/sold by[:\s]+([A-Za-z][^\n,;]{2,40})/i) || t.match(/respondent[:\s]+([A-Za-z][^\n,;]{2,40})/i);
  const seller_name = sellerMatch ? sellerMatch[1].trim() : null;

  // Auction name
  const auctionMatch = t.match(/auction[:\s]+([A-Za-z][^\n,;]{2,40})/i) || t.match(/(?:sold at|purchased at|from)\s+([A-Za-z][^\n,;]{2,40}auction[^\n,;]{0,20})/i);
  const auction_name = auctionMatch ? auctionMatch[1].trim() : null;

  // Claim type
  let claim_type = null;
  const tLower = t.toLowerCase();
  for (const [type, keywords] of Object.entries(CLAIM_KEYWORDS)) {
    if (keywords.some(k => tLower.includes(k))) { claim_type = type; break; }
  }

  return { vin, year, make, model, buyer_name, seller_name, auction_name, claim_type };
}

// GET /api/cases
router.get('/', (req, res) => {
  try {
    const orgId = parseInt(req.query.org);
    if (!orgId) return res.status(400).json({ error: 'org query param required' });
    const { status, search, page } = req.query;
    const result = getCases(req.app.locals.db, { orgId, status, search, page: parseInt(page) || 1 });
    res.json({ data: result });
  } catch (e) {
    console.error(e); res.status(500).json({ error: 'Failed to fetch cases' });
  }
});

// POST /api/cases/parse-email (must be before /:id)
router.post('/parse-email', (req, res) => {
  try {
    const { text } = req.body;
    if (!text) return res.status(400).json({ error: 'text required' });
    res.json({ data: parseEmail(text) });
  } catch (e) {
    console.error(e); res.status(500).json({ error: 'Parse failed' });
  }
});

// POST /api/cases
router.post('/', (req, res) => {
  try {
    const db = req.app.locals.db;
    const orgId = parseInt(req.body.org_id);
    if (!orgId) return res.status(400).json({ error: 'org_id required' });
    const caseNumber = generateCaseNumber(db, orgId);
    const c = createCase(db, { ...req.body, org_id: orgId, case_number: caseNumber });
    // Audit
    db.prepare(`INSERT INTO audit_log (case_id, user_id, action, from_status, to_status) VALUES (?, ?, 'Case Created', null, 'New')`).run(c.id, req.body.user_id || null);
    res.status(201).json({ data: c });
  } catch (e) {
    console.error(e); res.status(500).json({ error: 'Failed to create case' });
  }
});

// GET /api/cases/:id
router.get('/:id', (req, res) => {
  try {
    const c = getCaseById(req.app.locals.db, req.params.id);
    if (!c) return res.status(404).json({ error: 'Case not found' });
    res.json({ data: c });
  } catch (e) {
    console.error(e); res.status(500).json({ error: 'Failed to fetch case' });
  }
});

// PATCH /api/cases/:id/status
router.patch('/:id/status', (req, res) => {
  try {
    const { status, user_id } = req.body;
    if (!status || !VALID_STATUSES.includes(status)) {
      return res.status(400).json({ error: `Invalid status. Must be one of: ${VALID_STATUSES.join(', ')}` });
    }
    const c = updateStatus(req.app.locals.db, req.params.id, status, user_id);
    if (!c) return res.status(404).json({ error: 'Case not found' });
    res.json({ data: c });
  } catch (e) {
    console.error(e); res.status(500).json({ error: 'Failed to update status' });
  }
});

// POST /api/cases/:id/notes
router.post('/:id/notes', (req, res) => {
  try {
    const db = req.app.locals.db;
    const { body, author_id, is_internal } = req.body;
    if (!body || !body.trim()) return res.status(400).json({ error: 'Note body required' });
    const c = getCaseById(db, req.params.id);
    if (!c) return res.status(404).json({ error: 'Case not found' });
    addNote(db, req.params.id, { body: body.trim(), author_id, is_internal });
    res.status(201).json({ data: { message: 'Note added' } });
  } catch (e) {
    console.error(e); res.status(500).json({ error: 'Failed to add note' });
  }
});

module.exports = router;
