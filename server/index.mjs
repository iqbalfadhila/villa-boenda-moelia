import 'dotenv/config';
import app from './app.mjs';
import { isDokuConfigured } from './doku.mjs';
import { getStorageMode } from './storage.mjs';

const PORT = Number(process.env.PORT) || 3001;

app.listen(PORT, () => {
  console.log(
    `[BM Resort API] Running on http://localhost:${PORT} (payment: ${isDokuConfigured() ? 'DOKU' : 'MOCK'}, storage: ${getStorageMode().toUpperCase()})`
  );
});
