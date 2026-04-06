const express = require('express');
const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

const router = express.Router();
const DATA_DIR = path.join(__dirname, '..', 'data');

function investigatorPath(id) {
  // Sanitize id to prevent path traversal
  const safe = id.replace(/[^a-zA-Z0-9\-_]/g, '');
  return path.join(DATA_DIR, `${safe}.json`);
}

// GET /api/investigators — list all investigators (summary)
router.get('/', (_req, res) => {
  try {
    const files = fs.readdirSync(DATA_DIR).filter(f => f.endsWith('.json'));
    const list = files.map(file => {
      try {
        const raw = fs.readFileSync(path.join(DATA_DIR, file), 'utf8');
        const inv = JSON.parse(raw);
        return {
          id: inv.id,
          name: inv.identity?.name || 'Unnamed',
          occupation: inv.identity?.occupation || '',
          player: inv.identity?.player || '',
          updatedAt: inv.meta?.updatedAt || null,
        };
      } catch {
        return null;
      }
    }).filter(Boolean);
    res.json(list);
  } catch (err) {
    res.status(500).json({ error: 'Failed to list investigators', detail: err.message });
  }
});

// GET /api/investigators/:id — load a single investigator
router.get('/:id', (req, res) => {
  try {
    const filePath = investigatorPath(req.params.id);
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ error: 'Investigator not found' });
    }
    const raw = fs.readFileSync(filePath, 'utf8');
    res.json(JSON.parse(raw));
  } catch (err) {
    res.status(500).json({ error: 'Failed to load investigator', detail: err.message });
  }
});

// POST /api/investigators — create or update an investigator
router.post('/', (req, res) => {
  try {
    const data = req.body;
    if (!data || typeof data !== 'object') {
      return res.status(400).json({ error: 'Invalid body' });
    }

    const now = new Date().toISOString();
    if (!data.id) {
      data.id = uuidv4();
      data.meta = { createdAt: now, updatedAt: now };
    } else {
      data.meta = {
        createdAt: data.meta?.createdAt || now,
        updatedAt: now,
      };
    }

    const filePath = investigatorPath(data.id);
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
    res.json({ ok: true, id: data.id, updatedAt: data.meta.updatedAt });
  } catch (err) {
    res.status(500).json({ error: 'Failed to save investigator', detail: err.message });
  }
});

// DELETE /api/investigators/:id
router.delete('/:id', (req, res) => {
  try {
    const filePath = investigatorPath(req.params.id);
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ error: 'Investigator not found' });
    }
    fs.unlinkSync(filePath);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete investigator', detail: err.message });
  }
});

module.exports = router;
