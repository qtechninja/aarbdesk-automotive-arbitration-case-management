const express = require('express');
const router = express.Router();
const { getAll, getById, getUsers } = require('../models/organizations');

// GET /api/orgs
router.get('/', (req, res) => {
  try {
    res.json({ data: getAll(req.app.locals.db) });
  } catch (e) {
    console.error(e); res.status(500).json({ error: 'Failed to fetch orgs' });
  }
});

// GET /api/orgs/:id
router.get('/:id', (req, res) => {
  try {
    const org = getById(req.app.locals.db, req.params.id);
    if (!org) return res.status(404).json({ error: 'Org not found' });
    res.json({ data: org });
  } catch (e) {
    console.error(e); res.status(500).json({ error: 'Failed to fetch org' });
  }
});

// GET /api/orgs/:id/users
router.get('/:id/users', (req, res) => {
  try {
    res.json({ data: getUsers(req.app.locals.db, req.params.id) });
  } catch (e) {
    console.error(e); res.status(500).json({ error: 'Failed to fetch users' });
  }
});

module.exports = router;
