import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import requestRoutes from './routes/requests.js';

const app = express();
const PORT = 3000;
const __dirname = path.dirname(fileURLToPath(import.meta.url));

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.use('/api/requests', requestRoutes);

app.listen(PORT, () => {
  console.log(`Campus Help Desk running at http://localhost:${PORT}`);
});
