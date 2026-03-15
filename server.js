const express = require('express');
const fs = require('fs');
const path = require('path');
const multer = require('multer');

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, 'data');
const PASSWORD = process.env.PASSWORD || '';

if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });

app.use(express.json({ limit: '50mb' }));
app.use(express.static(path.join(__dirname, 'public')));

// Optional password middleware
function auth(req, res, next) {
  if (!PASSWORD) return next();
  const token = req.headers['x-password'] || req.query.password;
  if (token !== PASSWORD) return res.status(401).json({ error: 'Unauthorized' });
  next();
}

// List all .vkd files on the server
app.get('/api/files', auth, (req, res) => {
  const files = fs.readdirSync(DATA_DIR)
    .filter(f => f.endsWith('.vkd'))
    .map(f => {
      const stat = fs.statSync(path.join(DATA_DIR, f));
      return {
        name: f,
        size: stat.size,
        modified: stat.mtime.toISOString()
      };
    })
    .sort((a, b) => new Date(b.modified) - new Date(a.modified));
  res.json(files);
});

// Download a specific file from server
app.get('/api/files/:name', auth, (req, res) => {
  const name = path.basename(req.params.name);
  if (!name.endsWith('.vkd')) return res.status(400).json({ error: 'Invalid file type' });
  const filepath = path.join(DATA_DIR, name);
  if (!fs.existsSync(filepath)) return res.status(404).json({ error: 'File not found' });
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Content-Disposition', `attachment; filename="${name}"`);
  res.sendFile(filepath);
});

// Save / overwrite a file on the server
app.post('/api/files/:name', auth, (req, res) => {
  const name = path.basename(req.params.name);
  if (!name.endsWith('.vkd')) return res.status(400).json({ error: 'Invalid file type' });
  const filepath = path.join(DATA_DIR, name);
  try {
    fs.writeFileSync(filepath, JSON.stringify(req.body));
    res.json({ ok: true, name });
  } catch (e) {
    res.status(500).json({ error: 'Could not save file' });
  }
});

// Delete a file from server
app.delete('/api/files/:name', auth, (req, res) => {
  const name = path.basename(req.params.name);
  const filepath = path.join(DATA_DIR, name);
  if (!fs.existsSync(filepath)) return res.status(404).json({ error: 'File not found' });
  fs.unlinkSync(filepath);
  res.json({ ok: true });
});

app.listen(PORT, () => {
  console.log(`Vokabelkarten running on http://0.0.0.0:${PORT}`);
  console.log(`Data directory: ${DATA_DIR}`);
  console.log(`Password protection: ${PASSWORD ? 'enabled' : 'disabled'}`);
});
