import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const router = express.Router();
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const FILE = path.join(__dirname, '..', 'requests.json');

// ---------- helpers (fs module) ----------
function readRequests() {
  try {
    const data = fs.readFileSync(FILE, 'utf8');
    return data.trim() ? JSON.parse(data) : [];
  } catch (err) {
    return [];
  }
}

function writeRequests(requests) {
  fs.writeFileSync(FILE, JSON.stringify(requests, null, 2));
}

function validate(body) {
  const { studentName, email, category, description, priority } = body;
  if (!studentName || !email || !category || !description || !priority) {
    return 'All fields are required';
  }
  if (!/^\S+@\S+\.\S+$/.test(email)) {
    return 'Invalid email address';
  }
  return null;
}

// ---------- GET all ----------
router.get('/', (req, res) => {
  res.json(readRequests());
});

// ---------- GET one ----------
router.get('/:id', (req, res) => {
  const request = readRequests().find(r => r.id === Number(req.params.id));
  if (!request) return res.status(404).json({ message: 'Request not found' });
  res.json(request);
});

// ---------- POST create ----------
router.post('/', (req, res) => {
  const error = validate(req.body);
  if (error) return res.status(400).json({ message: error });

  const requests = readRequests();
  const newRequest = {
    id: requests.length ? Math.max(...requests.map(r => r.id)) + 1 : 1,
    studentName: req.body.studentName,
    email: req.body.email,
    category: req.body.category,
    description: req.body.description,
    priority: req.body.priority,
    status: 'Pending',
    createdAt: new Date().toISOString()
  };

  requests.push(newRequest);
  writeRequests(requests);
  res.status(201).json(newRequest);
});

// ---------- PUT update ----------
router.put('/:id', (req, res) => {
  const requests = readRequests();
  const index = requests.findIndex(r => r.id === Number(req.params.id));
  if (index === -1) return res.status(404).json({ message: 'Request not found' });

  const error = validate({ ...requests[index], ...req.body });
  if (error) return res.status(400).json({ message: error });

  requests[index] = { ...requests[index], ...req.body, id: requests[index].id };
  writeRequests(requests);
  res.json(requests[index]);
});

// ---------- DELETE ----------
router.delete('/:id', (req, res) => {
  const requests = readRequests();
  const index = requests.findIndex(r => r.id === Number(req.params.id));
  if (index === -1) return res.status(404).json({ message: 'Request not found' });

  const [removed] = requests.splice(index, 1);
  writeRequests(requests);
  res.json({ message: 'Request deleted', request: removed });
});

export default router;
