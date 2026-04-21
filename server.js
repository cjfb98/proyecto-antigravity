import express from 'express';
import sqlite3 from 'sqlite3';
import cors from 'cors';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Initialize Database
const dbPath = join(__dirname, 'database.sqlite');
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Error connecting to database:', err);
  } else {
    console.log('Connected to SQLite database.');
    initDb();
  }
});

// Create tables if they don't exist
function initDb() {
  db.serialize(() => {
    db.run(`CREATE TABLE IF NOT EXISTS assets (
      id TEXT PRIMARY KEY,
      inventoryNumber TEXT UNIQUE,
      description TEXT,
      category TEXT,
      serialNumber TEXT,
      acquisitionDate TEXT,
      cost REAL,
      location TEXT,
      responsible TEXT,
      status TEXT
    )`);

    db.run(`CREATE TABLE IF NOT EXISTS movements (
      id TEXT PRIMARY KEY,
      assetId TEXT,
      type TEXT,
      date TEXT,
      reason TEXT,
      newLocation TEXT,
      authorizedBy TEXT,
      assetInventoryNumber TEXT,
      assetDescription TEXT,
      previousLocation TEXT,
      FOREIGN KEY(assetId) REFERENCES assets(id)
    )`);

    // Seed dummy data if empty
    db.get("SELECT COUNT(*) as count FROM assets", [], (err, row) => {
      if (!err && row.count === 0) {
        console.log('Seeding initial dummy data...');
        const stmt = db.prepare("INSERT INTO assets VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)");
        stmt.run('1', 'INST-2026-0001', 'Laptop Dell Latitude 5420', '2.02', 'DL-123456', '2026-01-15', 12500, 'Departamento de Informática', 'Carlos Pérez', 'Bueno');
        stmt.run('2', 'INST-2026-0002', 'Escritorio de Madera Caoba', '2.02', 'S/N', '2026-02-10', 3500, 'Recursos Humanos', 'Ana Gómez', 'Bueno');
        stmt.run('3', 'INST-2026-0003', 'Impresora Multifuncional HP', '2.02', 'HP-987654', '2025-11-20', 4200, 'Contabilidad', 'Luis Martínez', 'Regular');
        stmt.run('4', 'INST-2026-0004', 'Silla Ergonómica', '2.02', 'S/N', '2023-05-12', 1500, 'Administración', 'María López', 'Malo');
        stmt.finalize();
      }
    });
  });
}

// API Routes
app.get('/api/assets', (req, res) => {
  db.all('SELECT * FROM assets', [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

app.post('/api/assets', (req, res) => {
  const { id, inventoryNumber, description, category, serialNumber, acquisitionDate, cost, location, responsible, status } = req.body;
  const query = `INSERT INTO assets (id, inventoryNumber, description, category, serialNumber, acquisitionDate, cost, location, responsible, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
  
  db.run(query, [id, inventoryNumber, description, category, serialNumber, acquisitionDate, cost, location, responsible, status], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ id, inventoryNumber, description, category, serialNumber, acquisitionDate, cost, location, responsible, status });
  });
});

app.put('/api/assets/:id', (req, res) => {
  const { id } = req.params;
  const updates = req.body;
  const keys = Object.keys(updates);
  const values = Object.values(updates);
  
  if (keys.length === 0) return res.json({ message: 'No updates provided' });

  const setString = keys.map(k => `${k} = ?`).join(', ');
  const query = `UPDATE assets SET ${setString} WHERE id = ?`;
  
  db.run(query, [...values, id], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: 'Asset updated successfully', changes: this.changes });
  });
});

app.get('/api/movements', (req, res) => {
  db.all('SELECT * FROM movements', [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

app.post('/api/movements', (req, res) => {
  const { id, assetId, type, date, reason, newLocation, authorizedBy, assetInventoryNumber, assetDescription, previousLocation } = req.body;
  const query = `INSERT INTO movements (id, assetId, type, date, reason, newLocation, authorizedBy, assetInventoryNumber, assetDescription, previousLocation) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
  
  db.run(query, [id, assetId, type, date, reason, newLocation, authorizedBy, assetInventoryNumber, assetDescription, previousLocation], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ id, assetId, type, date, reason, newLocation, authorizedBy, assetInventoryNumber, assetDescription, previousLocation });
  });
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
