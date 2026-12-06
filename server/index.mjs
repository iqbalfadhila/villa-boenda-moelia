import 'dotenv/config';
import app from './app.mjs';
import { isDokuConfigured } from './doku.mjs';

const PORT = Number(process.env.PORT) || 3001;

app.listen(PORT, () => {
  console.log(
    `[BM Villa API] Running on http://localhost:${PORT} (mode: ${isDokuConfigured() ? 'DOKU' : 'MOCK SIMULATION'})`
  );
});
